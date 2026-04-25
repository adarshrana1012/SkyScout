const db = require('../models/db');

async function addMoreData() {
    try {
        // Ensure we have a variety of flight statuses
        await db.query("UPDATE flights SET status = 'departed' WHERE flight_id % 5 = 0");
        await db.query("UPDATE flights SET status = 'cancelled' WHERE flight_id % 7 = 0");
        await db.query("UPDATE flights SET status = 'delayed' WHERE flight_id % 9 = 0");
        
        // Ensure we have some cancelled bookings
        await db.query("UPDATE bookings SET status = 'cancelled' WHERE booking_id % 4 = 0");
        
        // Add a few more users if needed
        await db.query("INSERT IGNORE INTO users (name, email, password, role) VALUES ('Demo User', 'user@demo.com', '$2b$10$7V/1C3uN.HkY/zO1z6mQ/u3q8K1V0yQZ2l2rL9oG3W6N8w7p4n7.O', 'user')");
        
        console.log('✓ Database enriched with varied statuses for demo.');
        process.exit(0);
    } catch (e) {
        console.error('Data enrichment failed:', e);
        process.exit(1);
    }
}

addMoreData();
