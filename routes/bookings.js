const express = require('express');
const router = express.Router();
const db = require('../models/db');
const requireAuth = require('../middleware/auth');
const requireAdmin = require('../middleware/adminOnly');
const { validateBooking } = require('../middleware/validate');

// --- #8 PNR Upgrade: 8-char alphanumeric with SKY- prefix ---
async function generateUniquePNR(connection) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusables
  const prefix = 'SS'; // SkyScout prefix
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = prefix;
    for (let i = 0; i < 8; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    const [rows] = await connection.query(
      'SELECT 1 FROM tickets WHERE pnr = ?', [code]
    );
    if (rows.length === 0) return code;
  }
  throw new Error('PNR generation failed');
}

// POST /
router.post('/', requireAuth, validateBooking, async (req, res) => {
    const { flight_id, class: travelClass, num_passengers, passengers, contact_phone } = req.body;

    const connection = await db.getConnection();
    try {
        // --- #10 Server-side validation (pre-check before SP) ---
        const [flights] = await connection.query('SELECT available_seats FROM flights WHERE flight_id = ?', [flight_id]);
        if (flights.length === 0) throw new Error('Flight not found');
        if (passengers.length > flights[0].available_seats) {
            throw new Error(`Only ${flights[0].available_seats} seats available, but ${passengers.length} passengers requested`);
        }

        await connection.beginTransaction();

        // 1. Lock flight row
        const [fl] = await connection.query(
            'SELECT fare_economy, fare_business FROM flights WHERE flight_id = ? FOR UPDATE',
            [flight_id]
        );
        if (fl.length === 0) throw new Error('Flight not found');
        
        const fare = travelClass === 'business' ? fl[0].fare_business : fl[0].fare_economy;
        const totalAmount = fare * num_passengers;

        // 2. Insert booking
        const [bkRes] = await connection.query(
            'INSERT INTO bookings (user_id, flight_id, total_amount, class, num_passengers, status) VALUES (?, ?, ?, ?, ?, ?)',
            [req.session.user.user_id, flight_id, totalAmount, travelClass, num_passengers, 'confirmed']
        );
        const booking_id = bkRes.insertId;

        // 2b. Save phone back to user if provided
        if (contact_phone) {
            await connection.query('UPDATE users SET phone = ? WHERE user_id = ?', [contact_phone, req.session.user.user_id]);
        }

        // 3. Insert payment
        await connection.query(
            'INSERT INTO payments (booking_id, amount, method, transaction_id) VALUES (?, ?, ?, ?)',
            [booking_id, totalAmount, 'mock', 'TXN' + Date.now()]
        );

        // 4. Insert passengers and tickets
        const pnrList = [];
        for (let i = 0; i < passengers.length; i++) {
            const pax = passengers[i];
            const pnr = await generateUniquePNR(connection);
            pnrList.push(pnr);
            
            await connection.query(
                'INSERT INTO tickets (booking_id, passenger_name, pnr) VALUES (?, ?, ?)',
                [booking_id, pax.name, pnr]
            );

            await connection.query(
                'INSERT INTO passengers (booking_id, name, age, gender, nationality) VALUES (?, ?, ?, ?, ?)',
                [booking_id, pax.name, pax.age || null, pax.gender || null, pax.nationality || 'Indian']
            );
        }

        await connection.commit();

        // Available_seats are updated by the 'after_booking_insert' trigger on DB automatically
        
        res.json({ success: true, booking_id, pnr_list: pnrList, total_amount: totalAmount });
    } catch (error) {
        if (connection) await connection.rollback();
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

// Enhanced cancel endpoint: tiered refund logic
function calculateRefund(totalAmount, hoursBeforeDeparture) {
  if (hoursBeforeDeparture > 48) return totalAmount * 0.90; // 90% refund
  if (hoursBeforeDeparture > 24) return totalAmount * 0.75; // 75% refund
  if (hoursBeforeDeparture > 4)  return totalAmount * 0.50; // 50% refund
  return 0; // within 4 hours: no refund
}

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
        
        // Tiered refund calculation
        const hoursLeft = (departureTime - Date.now()) / 3600000;
        const refundAmount = calculateRefund(booking.total_amount, hoursLeft);

        // Seat restoration is now automatically handled by the 'after_booking_cancel' trigger
        await connection.query(
          `INSERT INTO payments (booking_id, amount, method, transaction_id) VALUES (?, ?, 'refund', ?)`,
          [bookingId, -refundAmount, 'REF_' + Date.now()]
        );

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

// GET /api/bookings/:id/ticket — returns printable HTML
router.get('/:id/ticket', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, f.flight_number, f.departure_time, f.arrival_time,
             al.name AS airline, a_s.city AS from_city, a_s.iata_code AS from_code,
             a_d.city AS to_city,   a_d.iata_code AS to_code,
             t.pnr, t.seat_number, t.passenger_name
      FROM bookings b
      JOIN flights f ON b.flight_id = f.flight_id
      JOIN airlines al ON f.airline_id = al.airline_id
      JOIN airports a_s ON f.source_airport_id = a_s.airport_id
      JOIN airports a_d ON f.dest_airport_id = a_d.airport_id
      JOIN tickets t ON t.booking_id = b.booking_id
      WHERE b.booking_id = ? AND b.user_id = ?`,
      [req.params.id, req.session.user.user_id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Ticket not found' });

    res.json({ success: true, ticket: rows[0] });
    // Frontend: window.print() on a ticket-template page
  } catch (error) {
    console.error('Ticket error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
