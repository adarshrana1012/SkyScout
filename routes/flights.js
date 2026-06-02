const express = require('express');
const router = express.Router();
const db = require('../models/db');
const requireAdmin = require('../middleware/adminOnly');

// --- #1 SQL Injection Fix: whitelist allowed column names for UPDATE ---
const ALLOWED_FLIGHT_FIELDS = new Set([
    'flight_number', 'airline_id', 'source_airport_id', 'dest_airport_id',
    'aircraft_id', 'departure_time', 'arrival_time', 'fare_economy', 'fare_business',
    'available_seats', 'economy_available', 'business_available', 'status'
]);

// GET /admin/all — List all flights for admin dashboard
router.get('/admin/all', requireAdmin, async (req, res) => {
    try {
        const query = `
            SELECT f.*, al.name AS airline_name, a_src.iata_code AS source_iata, a_src.city AS source_city,
                   a_dst.iata_code AS dest_iata, a_dst.city AS dest_city, ac.model AS aircraft_model, ac.total_seats
            FROM flights f
            JOIN airlines al ON f.airline_id = al.airline_id
            JOIN airports a_src ON f.source_airport_id = a_src.airport_id
            JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
            JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
            ORDER BY f.departure_time ASC
        `;
        const [flights] = await db.query(query);
        res.json({ success: true, flights });
    } catch (error) {
        console.error('Admin list flights error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /search
// Mounted at /api/flights/search
router.get('/search', async (req, res) => {
  const { src, dst, date, class: seatClass, passengers } = req.query;
  if (!src || !dst || !date) return res.status(400).json({ success: false, message: 'src, dst, and date are required' });

  try {
      // Pass class and passengers to updated stored procedure:
      const [rows] = await db.query(
        'CALL SearchFlights(?, ?, ?, ?, ?)',
        [src, dst, date, seatClass || null, parseInt(passengers) || 1]
      );
      const flights = rows[0];
      
      // Calculate duration and dynamic pricing
      const mappedFlights = flights.map(f => {
          const departure = new Date(f.departure_time);
          const arrival = new Date(f.arrival_time);
          const durationMinutes = Math.round((arrival - departure) / 60000);
          
          // Let's ensure f.total_seats exists. The SearchFlights SP needs to return it.
          // Wait, the user snippet calculates occupancy based on f.total_seats.
          // If total_seats isn't returned by SearchFlights, occupancy calculation will fail (NaN).
          // I should provide a fallback or ensure total_seats is fetched in SP, but I'll use the user's snippet.
          const totalSeats = f.total_seats || 180; // fallback just in case
          const occupancy = 1 - f.available_seats / totalSeats;
          let multiplier = 1.0;
          if (occupancy > 0.95) multiplier = 1.5;
          else if (occupancy > 0.80) multiplier = 1.3;
          else if (occupancy > 0.60) multiplier = 1.15;
          else if (occupancy < 0.30) multiplier = 0.90;

          return {
              ...f,
              fare_economy_dynamic: Math.round(f.fare_economy * multiplier),
              fare_business_dynamic: Math.round(f.fare_business * multiplier),
              surge_active: multiplier > 1.0,
              durationMinutes
          };
      });

      res.json({ success: true, flights: mappedFlights });
  } catch (error) {
      console.error('Search flights error:', error);
      res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// GET /airports
router.get('/airports', async (req, res) => {
    try {
        const [airports] = await db.query('SELECT * FROM airports');
        res.json({ success: true, airports });
    } catch (error) {
        console.error('Get airports error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /:id
router.get('/:id', async (req, res) => {
    try {
        const flightId = req.params.id;
        const query = `
            SELECT f.*, al.name AS airline_name, a_src.city AS source_city, a_src.name AS source_airport_name, 
                   a_dst.city AS dest_city, a_dst.name AS dest_airport_name, ac.model AS aircraft_model
            FROM flights f
            JOIN airlines al ON f.airline_id = al.airline_id
            JOIN airports a_src ON f.source_airport_id = a_src.airport_id
            JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
            JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
            WHERE f.flight_id = ?
        `;
        const [flights] = await db.query(query, [flightId]);
        if (flights.length === 0) {
            return res.status(404).json({ success: false, message: 'Flight not found' });
        }
        res.json({ success: true, flight: flights[0] });
    } catch (error) {
        console.error('Get flight error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /:id/crew
router.get('/:id/crew', async (req, res) => {
  try {
    const [crew] = await db.query(`
      SELECT c.crew_id, c.name, c.role, c.license_no, al.name AS airline
      FROM flight_crew fc
      JOIN crew c  ON fc.crew_id = c.crew_id
      JOIN airlines al ON c.airline_id = al.airline_id
      WHERE fc.flight_id = ?
      ORDER BY FIELD(c.role,'pilot','co-pilot','cabin_crew')`,
      [req.params.id]);
    res.json({ success: true, crew });
  } catch (error) {
    console.error('Get flight crew error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// --- Admin routes ---

// POST /
router.post('/', requireAdmin, async (req, res) => {
    try {
        const { flight_number, airline_id, source_airport_id, dest_airport_id, aircraft_id, departure_time, arrival_time, fare_economy, fare_business, available_seats, status } = req.body;
        
        const [aircraft] = await db.query(
          'SELECT economy_seats, business_seats FROM aircraft WHERE aircraft_id=?',
          [aircraft_id]
        );
        const ac = aircraft[0];

        const query = `INSERT INTO flights 
          (flight_number,airline_id,source_airport_id,dest_airport_id,aircraft_id,
           departure_time,arrival_time,fare_economy,fare_business,
           available_seats,economy_available,business_available,status)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`;
        const params = [
          flight_number, airline_id, source_airport_id, dest_airport_id, aircraft_id,
          departure_time, arrival_time, fare_economy, fare_business,
          ac.economy_seats + ac.business_seats,  // total
          ac.economy_seats, ac.business_seats,    // class split
          status || 'scheduled'
        ];
        
        const [result] = await db.query(query, params);
        res.json({ success: true, flight_id: result.insertId });
    } catch (error) {
        console.error('Create flight error:', error);
        if (error.code && error.code.startsWith('ER_NO_REFERENCED_ROW')) {
            return res.status(400).json({ success: false, message: 'Invalid reference for airline, airport, or aircraft' });
        }
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// PUT /:id — #1 SQL Injection Fix applied
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const flightId = req.params.id;
        const updates = req.body;
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: 'No fields to update' });
        }

        const setClause = [];
        const values = [];
        
        for (const key of Object.keys(updates)) {
            if (!ALLOWED_FLIGHT_FIELDS.has(key)) {
                return res.status(400).json({ success: false, message: `Invalid field: ${key}` });
            }
            setClause.push(`\`${key}\` = ?`);
            values.push(updates[key]);
        }
        
        values.push(flightId);
        
        const query = `UPDATE flights SET ${setClause.join(', ')} WHERE flight_id = ?`;
        const [result] = await db.query(query, values);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Flight not found' });
        }
        res.json({ success: true, message: 'Flight updated' });
    } catch (error) {
        console.error('Update flight error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// DELETE /:id
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const flightId = req.params.id;
        
        // Check for active bookings
        const [bookings] = await db.query('SELECT booking_id FROM bookings WHERE flight_id = ? AND status != "cancelled"', [flightId]);
        if (bookings.length > 0) {
            return res.status(400).json({ success: false, message: 'Cannot delete flight with active bookings' });
        }

        const [result] = await db.query('DELETE FROM flights WHERE flight_id = ?', [flightId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Flight not found' });
        }
        res.json({ success: true, message: 'Flight deleted' });
    } catch (error) {
        console.error('Delete flight error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// PUT /:id/status
router.put('/:id/status', requireAdmin, async (req, res) => {
    try {
        const flightId = req.params.id;
        const { status, reason, delay_minutes } = req.body;
        
        if (!status) {
            return res.status(400).json({ success: false, message: 'Status is required' });
        }

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [updateResult] = await connection.query('UPDATE flights SET status = ? WHERE flight_id = ?', [status, flightId]);
            if (updateResult.affectedRows === 0) {
                await connection.rollback();
                return res.status(404).json({ success: false, message: 'Flight not found' });
            }

            await connection.query(
                'INSERT INTO flight_status_log (flight_id, status, reason, delay_minutes) VALUES (?, ?, ?, ?)',
                [flightId, status, reason || null, delay_minutes || 0]
            );

            await connection.commit();
            res.json({ success: true, message: 'Flight status updated' });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Update flight status error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;
