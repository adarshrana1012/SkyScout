const pool = require('../models/db.js');

async function setup() {
    try {
        const [airlines] = await pool.query('SELECT airline_id FROM airlines LIMIT 1');
        const [source] = await pool.query('SELECT airport_id FROM airports WHERE iata_code = "BOM"');
        const [dest] = await pool.query('SELECT airport_id FROM airports WHERE iata_code = "DEL"');
        const [aircraft] = await pool.query('SELECT aircraft_id, total_seats, economy_seats, business_seats FROM aircraft LIMIT 1');

        if (airlines.length === 0 || source.length === 0 || dest.length === 0 || aircraft.length === 0) {
            console.error('Missing base data to add flights.');
            process.exit(1);
        }

        const aid = airlines[0].airline_id;
        const sid = source[0].airport_id;
        const did = dest[0].airport_id;
        const acid = aircraft[0].aircraft_id;
        const seats = aircraft[0].total_seats;
        const eco_seats = aircraft[0].economy_seats;
        const biz_seats = aircraft[0].business_seats;

        const dates = [
            '2026-04-30 10:00:00',
            '2026-05-01 14:30:00',
            '2026-05-03 09:00:00',
            '2026-03-03 12:00:00' // Including March 3 as requested, though it's past
        ];

        for (const date of dates) {
            const [existing] = await pool.query('SELECT flight_id FROM flights WHERE departure_time = ? AND source_airport_id = ? AND dest_airport_id = ?', [date, sid, did]);
            if (existing.length === 0) {
                const flight_num = 'SS' + Math.floor(100 + Math.random() * 900);
                await pool.query(
                    'INSERT INTO flights (flight_number, airline_id, source_airport_id, dest_airport_id, aircraft_id, departure_time, arrival_time, fare_economy, fare_business, available_seats, economy_available, business_available, status) VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(?, INTERVAL 2 HOUR), 5500.00, 12000.00, ?, ?, ?, "scheduled")',
                    [flight_num, aid, sid, did, acid, date, date, seats, eco_seats, biz_seats]
                );
                console.log(`Added flight ${flight_num} for ${date}`);
            } else {
                console.log(`Flight already exists for ${date}`);
            }
        }

        const [results] = await pool.query(`
            SELECT f.flight_id, f.flight_number, s.city as src_city, s.iata_code as src_iata, 
                   d.city as dst_city, d.iata_code as dst_iata, f.departure_time, f.fare_economy 
            FROM flights f 
            JOIN airports s ON f.source_airport_id = s.airport_id 
            JOIN airports d ON f.dest_airport_id = d.airport_id 
            WHERE f.departure_time >= '2026-04-29'
            ORDER BY f.departure_time ASC
        `);
        console.log('\n--- Available Flights for Demonstration ---');
        results.forEach(f => {
            console.log(`${f.src_iata} -> ${f.dst_iata} | ${f.departure_time.toISOString()} | Flight: ${f.flight_number} | Price: ₹${f.fare_economy}`);
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

setup();
