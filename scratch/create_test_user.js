const db = require('../models/db');
const bcrypt = require('bcryptjs');

async function createTestUser() {
    try {
        const name = 'John Doe';
        const email = 'john@example.com';
        const password = 'user123';
        const role = 'user';

        const [existing] = await db.query('SELECT user_id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            console.log('Test user already exists.');
            process.exit(0);
        }

        const password_hash = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, password_hash, role]
        );

        console.log('=========================================');
        console.log('TEST USER CREATED SUCCESSFULLY');
        console.log('Email: john@example.com');
        console.log('Password: user123');
        console.log('=========================================');
        
    } catch (err) {
        console.error('Error creating test user:', err);
    } finally {
        process.exit();
    }
}

createTestUser();
