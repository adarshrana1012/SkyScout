// Quick diagnostic script to test DB connection and queries
require('dotenv').config();
const db = require('./models/db');

async function run() {
    try {
        console.log('1. Testing basic connection...');
        const [r1] = await db.query('SELECT 1 AS ok');
        console.log('   OK:', r1);

        console.log('2. Listing tables...');
        const [tables] = await db.query('SHOW TABLES');
        console.log('   Tables:', tables.map(t => Object.values(t)[0]).join(', '));

        console.log('3. Counting airports...');
        const [ac] = await db.query('SELECT COUNT(*) AS cnt FROM airports');
        console.log('   Airports:', ac[0].cnt);

        console.log('4. Counting flights...');
        const [fc] = await db.query('SELECT COUNT(*) AS cnt FROM flights');
        console.log('   Flights:', fc[0].cnt);

        console.log('5. Testing SearchFlights procedure...');
        const [rows] = await db.query('CALL SearchFlights(?, ?, ?)', ['BOM', 'DEL', '2025-05-01']);
        console.log('   SearchFlights result rows:', rows[0]?.length || 0);

        console.log('6. Testing user insert (then delete)...');
        const bcrypt = require('bcryptjs');
        const hash = await bcrypt.hash('testpass123', 10);
        console.log('   Hash generated:', hash.substring(0, 20) + '...');
        const [ins] = await db.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', ['Test User', 'diag_test@test.com', hash, 'user']);
        console.log('   Inserted user_id:', ins.insertId);
        await db.query('DELETE FROM users WHERE email = ?', ['diag_test@test.com']);
        console.log('   Cleaned up test user.');

        console.log('\n✅ ALL DIAGNOSTICS PASSED');
    } catch (err) {
        console.error('\n❌ DIAGNOSTIC FAILED:', err.message);
        console.error('   Full error:', err);
    } finally {
        process.exit(0);
    }
}
run();
