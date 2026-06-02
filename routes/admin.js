const express = require('express');
const router = express.Router();
const db = require('../models/db');
const requireAdmin = require('../middleware/adminOnly');

// GET /api/admin/stats — for admin dashboard cards
router.get('/stats', requireAdmin, async (req, res) => {
    try {
        const [stats] = await db.query(`
          SELECT
            (SELECT COUNT(*) FROM flights 
             WHERE status='scheduled') AS active_flights,
            (SELECT COUNT(*) FROM bookings 
             WHERE status='confirmed') AS active_bookings,
            (SELECT COALESCE(SUM(amount),0) FROM payments 
             WHERE amount > 0 
             AND paid_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)) AS monthly_revenue,
            (SELECT COUNT(*) FROM users 
             WHERE role='user') AS total_users,
            (SELECT COUNT(*) FROM bookings 
             WHERE status='cancelled') AS cancellations
        `);
        res.json({ success: true, stats: stats[0] });
    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /api/admin/flights — list all flights for management
router.get('/flights', requireAdmin, async (req, res) => {
    try {
        const [flights] = await db.query(`
            SELECT f.*, al.name AS airline_name, 
                   a_src.city AS source_city, a_dst.city AS dest_city,
                   ac.model AS aircraft_model
            FROM flights f
            JOIN airlines al ON f.airline_id = al.airline_id
            JOIN airports a_src ON f.source_airport_id = a_src.airport_id
            JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
            JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
            ORDER BY f.departure_time DESC
        `);
        res.json({ success: true, flights });
    } catch (error) {
        console.error('Admin flights error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /api/admin/users — list all users
router.get('/users', requireAdmin, async (req, res) => {
    try {
        const [users] = await db.query('SELECT user_id, name, email, role, created_at FROM users ORDER BY created_at DESC');
        res.json({ success: true, users });
    } catch (error) {
        console.error('Admin users error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /api/admin/bookings — list all bookings
router.get('/bookings', requireAdmin, async (req, res) => {
    try {
        const [bookings] = await db.query(`
            SELECT b.*, u.name AS user_name, f.flight_number, 
                   a_src.iata_code AS src, a_dst.iata_code AS dst,
                   p.amount AS paid_amount
            FROM bookings b
            JOIN users u ON b.user_id = u.user_id
            JOIN flights f ON b.flight_id = f.flight_id
            JOIN airports a_src ON f.source_airport_id = a_src.airport_id
            JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
            LEFT JOIN payments p ON b.booking_id = p.booking_id
            ORDER BY b.booking_date DESC
        `);
        res.json({ success: true, bookings });
    } catch (error) {
        console.error('Admin bookings error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /api/admin/airports — list all airports
router.get('/airports', requireAdmin, async (req, res) => {
    try {
        const [airports] = await db.query('SELECT * FROM airports ORDER BY city ASC');
        res.json({ success: true, airports });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /api/admin/airlines — list all airlines
router.get('/airlines', requireAdmin, async (req, res) => {
    try {
        const [airlines] = await db.query('SELECT * FROM airlines ORDER BY name ASC');
        res.json({ success: true, airlines });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /api/admin/revenue-stats — for dashboard charts
router.get('/revenue-stats', requireAdmin, async (req, res) => {
    try {
        const [revenue] = await db.query(`
            SELECT DATE_FORMAT(paid_at, '%b %d') AS day, SUM(amount) AS total
            FROM payments
            WHERE paid_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY day ORDER BY MIN(paid_at) ASC
        `);
        res.json({ success: true, revenue });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// PUT /api/admin/airports/:id — update airport info
router.put('/airports/:id', requireAdmin, async (req, res) => {
    const { name, city, country } = req.body;
    try {
        await db.query('UPDATE airports SET name=?, city=?, country=? WHERE airport_id=?', [name, city, country, req.params.id]);
        res.json({ success: true, message: 'Airport updated' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// PUT /api/admin/airlines/:id — update airline info
router.put('/airlines/:id', requireAdmin, async (req, res) => {
    const { name, country } = req.body;
    try {
        await db.query('UPDATE airlines SET name=?, country=? WHERE airline_id=?', [name, country, req.params.id]);
        res.json({ success: true, message: 'Airline updated' });
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// GET /api/admin/routes-stats — popular routes
router.get('/routes-stats', requireAdmin, async (req, res) => {
  try {
    const [routes] = await db.query(`
      SELECT
        CONCAT(a_s.iata_code,' → ',a_d.iata_code) AS route,
        COUNT(b.booking_id)   AS bookings,
        SUM(b.num_passengers) AS passengers,
        SUM(p.amount)         AS revenue,
        ROUND(AVG(b.total_amount),2) AS avg_fare
      FROM bookings b
      JOIN flights f   ON b.flight_id=f.flight_id
      JOIN airports a_s ON f.source_airport_id=a_s.airport_id
      JOIN airports a_d ON f.dest_airport_id=a_d.airport_id
      LEFT JOIN payments p ON b.booking_id=p.booking_id AND p.amount>0
      WHERE b.status != 'cancelled'
      GROUP BY f.source_airport_id, f.dest_airport_id
      ORDER BY bookings DESC LIMIT 10`);
    res.json({ success: true, routes });
  } catch (error) {
    console.error('Admin routes stats error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;
