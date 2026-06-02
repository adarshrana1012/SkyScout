const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../models/db');
const requireAuth = require('../middleware/auth');
const { validateRegister, validateLogin } = require('../middleware/validate');

// Dummy hash for timing-safe comparison when user not found (#7)
const DUMMY_HASH = '$2b$10$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ012';

// POST /api/auth/register
router.post('/register', validateRegister, async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        const [existing] = await db.query('SELECT user_id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        
        const [result] = await db.query(
            'INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)',
            [name, email, password_hash, 'user', phone || null]
        );

        res.json({ success: true, userId: result.insertId });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// POST /api/auth/login
router.post('/login', validateLogin, async (req, res) => {
    try {
        const { email, password } = req.body;

        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

        // --- #7 Timing Attack Fix: always run bcrypt.compare ---
        const hash = users.length > 0 ? users[0].password_hash : DUMMY_HASH;
        const match = await bcrypt.compare(password, hash);

        if (users.length === 0 || !match) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const user = users[0];

        // --- #6 Session Fixation Fix: regenerate session ID after login ---
        const userData = {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
        };

        req.session.regenerate((err) => {
            if (err) {
                console.error('Session regeneration error:', err);
                return res.status(500).json({ success: false, message: 'Internal server error' });
            }
            req.session.user = userData;
            res.json({ success: true, user: req.session.user });
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({ success: false, message: 'Could not log out' });
        }
        res.clearCookie('connect.sid');
        res.json({ success: true });
    });
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
  if (req.session?.user) {
    try {
        const [users] = await db.query('SELECT user_id, name, email, role, phone FROM users WHERE user_id = ?', [req.session.user.user_id]);
        if (users.length > 0) {
            const user = users[0];
            // Update session with fresh data
            req.session.user = user;
            return res.json({ success: true, user });
        }
    } catch (err) {
        console.error('Me error:', err);
    }
    return res.json({ success: true, user: req.session.user });
  }
  res.status(401).json({ success: false, message: 'Not authenticated' });
});

module.exports = router;
