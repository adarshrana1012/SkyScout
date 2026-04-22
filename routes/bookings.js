const express = require('express');
const router = express.Router();
const db = require('../models/db');
const requireAuth = require('../middleware/auth');
const requireAdmin = require('../middleware/adminOnly');
const { validateBooking } = require('../middleware/validate');

// --- #8 PNR Collision Fix: unique-safe generation with DB check ---
async function generateUniquePNR(connection) {
    for (let attempt = 0; attempt < 10; attempt++) {
        const pnr = Math.random().toString(36).substring(2, 8).toUpperCase();
        const [rows] = await connection.query('SELECT 1 FROM tickets WHERE pnr = ?', [pnr]);
        if (rows.length === 0) return pnr;
    }
    throw new Error('Could not generate unique PNR after 10 attempts');
}

// POST /
router.post('/', requireAuth, validateBooking, async (req, res) => {
    const { flight_id, class: travelClass, num_passengers, passengers } = req.body;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [flights] = await connection.query('SELECT fare_economy, fare_business, available_seats FROM flights WHERE flight_id = ? FOR UPDATE', [flight_id]);
        if (flights.length === 0) {
            throw new Error('Flight not found');
        }
        
        const flight = flights[0];

        // --- #10 Server-side validation: passengers.length must not exceed available seats ---
        if (passengers.length > flight.available_seats) {
            throw new Error(`Only ${flight.available_seats} seats available, but ${passengers.length} passengers requested`);
        }

        if (flight.available_seats < num_passengers) {
            throw new Error('Not enough seats available'); 
        }

        const fare = travelClass === 'business' ? flight.fare_business : flight.fare_economy;
        // make sure fare works as number
        const totalAmount = parseFloat(fare) * num_passengers;

        // INSERT into bookings
        const [bookingRes] = await connection.query(
            'INSERT INTO bookings (user_id, flight_id, total_amount, class, num_passengers, status) VALUES (?, ?, ?, ?, ?, ?)',
            [req.session.user.user_id, flight_id, totalAmount, travelClass, num_passengers, 'confirmed']
        );
        const bookingId = bookingRes.insertId;

        // INSERT into payments
        await connection.query(
            'INSERT INTO payments (booking_id, amount, method, transaction_id) VALUES (?, ?, ?, ?)',
            [bookingId, totalAmount, 'mock', 'MOCK_' + Date.now()]
        );

        // INSERT into tickets with unique PNR (#8)
        const pnrList = [];
        for (let i = 0; i < passengers.length; i++) {
            const pnr = await generateUniquePNR(connection);
            pnrList.push(pnr);
            await connection.query(
                'INSERT INTO tickets (booking_id, passenger_name, pnr) VALUES (?, ?, ?)',
                [bookingId, passengers[i].name, pnr]
            );
        }

        // Available_seats are updated by the 'after_booking_insert' trigger on DB automatically
        
        await connection.commit();
        res.json({ success: true, booking_id: bookingId, pnr_list: pnrList, total_amount: totalAmount });
    } catch (error) {
        await connection.rollback();
        console.error('Booking error:', error);
        res.status(400).json({ success: false, message: error.message || 'Internal server error' });
    } finally {
        connection.release();
    }
});

// GET /my
router.get('/my', requireAuth, async (req, res) => {
    try {
        const query = `
            SELECT b.*, f.flight_number, f.departure_time, f.arrival_time, al.name AS airline_name,
                   a_src.city AS source_city, a_dst.city AS dest_city
            FROM bookings b
            JOIN flights f ON b.flight_id = f.flight_id
            JOIN airlines al ON f.airline_id = al.airline_id
            JOIN airports a_src ON f.source_airport_id = a_src.airport_id
            JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
            WHERE b.user_id = ?
            ORDER BY b.booking_date DESC
        `;
        const [bookings] = await db.query(query, [req.session.user.user_id]);
        res.json({ success: true, bookings });
    } catch (error) {
        console.error('Get my bookings error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /admin/bookings (Admin only API)
// Placed before /:id so it triggers before dynamic params match
router.get('/admin/bookings', requireAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        const searchPNR = req.query.search;

        let query = `
            SELECT b.*, u.name AS user_name, u.email AS user_email, f.flight_number
            FROM bookings b
            JOIN users u ON b.user_id = u.user_id
            JOIN flights f ON b.flight_id = f.flight_id
        `;
        let countQuery = 'SELECT COUNT(DISTINCT b.booking_id) AS total FROM bookings b JOIN users u ON b.user_id = u.user_id JOIN flights f ON b.flight_id = f.flight_id';
        const queryParams = [];

        if (searchPNR) {
            const joinTickets = ' JOIN tickets t ON b.booking_id = t.booking_id WHERE t.pnr = ?';
            query += joinTickets;
            countQuery += joinTickets;
            queryParams.push(searchPNR);
        }

        query += ' ORDER BY b.booking_date DESC LIMIT ? OFFSET ?';
        queryParams.push(limit, offset);

        const [bookings] = await db.query(query, queryParams);
        const [countResult] = await db.query(countQuery, searchPNR ? [searchPNR] : []);
        const total = countResult[0].total;

        res.json({ success: true, data: bookings, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } });
    } catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /:id
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const bookingId = req.params.id;
        
        const [bookings] = await db.query('SELECT * FROM bookings WHERE booking_id = ?', [bookingId]);
        
        if (bookings.length === 0) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }
        
        const booking = bookings[0];
        if (booking.user_id !== req.session.user.user_id && req.session.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const [tickets] = await db.query('SELECT * FROM tickets WHERE booking_id = ?', [bookingId]);
        const [payments] = await db.query('SELECT * FROM payments WHERE booking_id = ?', [bookingId]);

        res.json({ success: true, booking, tickets, payments });
    } catch (error) {
        console.error('Get booking entry error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// PUT /:id/cancel
router.put('/:id/cancel', requireAuth, async (req, res) => {
    const bookingId = req.params.id;
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [bookings] = await connection.query('SELECT b.*, f.departure_time FROM bookings b JOIN flights f ON b.flight_id = f.flight_id WHERE b.booking_id = ? FOR UPDATE', [bookingId]);
        
        if (bookings.length === 0) {
            throw new Error('Booking not found');
        }

        const booking = bookings[0];
        
        if (booking.user_id !== req.session.user.user_id && req.session.user.role !== 'admin') {
            throw new Error('Forbidden');
        }

        if (booking.status === 'cancelled') {
            throw new Error('Booking already cancelled');
        }

        const departureTime = new Date(booking.departure_time);
        const nowPlus2Hours = new Date(Date.now() + 2 * 60 * 60 * 1000);
        
        if (departureTime <= nowPlus2Hours) {
            throw new Error('Cannot cancel within 2 hours of departure');
        }

        await connection.query('UPDATE bookings SET status = "cancelled" WHERE booking_id = ?', [bookingId]);
        await connection.query('UPDATE flights SET available_seats = available_seats + ? WHERE flight_id = ?', [booking.num_passengers, booking.flight_id]);
        await connection.query('INSERT INTO payments (booking_id, amount, method, transaction_id) VALUES (?, ?, ?, ?)', [bookingId, -booking.total_amount, 'refund', 'REF_' + Date.now()]);

        await connection.commit();
        res.json({ success: true, message: 'Booking cancelled successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Cancel booking error:', error);
        res.status(400).json({ success: false, message: error.message || 'Internal server error' });
    } finally {
        connection.release();
    }
});

module.exports = router;
