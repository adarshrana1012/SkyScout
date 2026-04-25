require('dotenv').config();
const db = require('./models/db');
async function run() {
    try {
        // Test search procedure
        const [rows] = await db.query('CALL SearchFlights(?, ?, ?)', ['BOM', 'DEL', '2025-05-01']);
        console.log('SEARCH_OK rows=' + (rows[0] ? rows[0].length : 0));
    } catch (err) {
        console.log('SEARCH_ERR: ' + err.message);
    }
    try {
        // Test simple flight query
        const [rows] = await db.query('SELECT COUNT(*) AS cnt FROM flights');
        console.log('FLIGHTS_COUNT=' + rows[0].cnt);
    } catch (err) {
        console.log('FLIGHTS_ERR: ' + err.message);
    }
    try {
        // Test airports
        const [rows] = await db.query('SELECT COUNT(*) AS cnt FROM airports');
        console.log('AIRPORTS_COUNT=' + rows[0].cnt);
    } catch (err) {
        console.log('AIRPORTS_ERR: ' + err.message);
    }
    process.exit(0);
}
run();
