const db = require('../models/db');

async function fixData() {
    try {
        // Add data for filters
        await db.query("UPDATE flights SET status = 'departed' WHERE flight_id IN (1, 2)");
        await db.query("UPDATE flights SET status = 'cancelled' WHERE flight_id IN (3)");
        
        // Add a cancelled booking
        await db.query("UPDATE bookings SET status = 'cancelled' WHERE booking_id = (SELECT MIN(booking_id) FROM (SELECT booking_id FROM bookings) AS t)");
        
        console.log('✓ Data updated for demo filters');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

fixData();
