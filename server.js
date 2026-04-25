require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// --- #3 CORS Restriction: whitelist origins instead of allowing all ---
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (server-to-server, curl, same-origin)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- #4 Secure session cookies ---
app.use(session({
    secret: process.env.SESSION_SECRET || 'skyscout_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// --- #2 Rate Limiting on Auth Endpoints: 10 requests per 15 min ---
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { success: false, message: 'Too many attempts, please try again after 15 minutes' },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api/auth', authLimiter);

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/flights', require('./routes/flights'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin', require('./routes/admin'));

// --- #18 Airport Caching: cache static airport list for 1 hour ---
let airportCache = null, airportCacheTime = 0;
app.get('/api/airports', async (req, res) => {
    try {
        if (airportCache && Date.now() - airportCacheTime < 3_600_000) {
            return res.json({ success: true, airports: airportCache, cached: true });
        }
        const db = require('./models/db');
        const [airports] = await db.query('SELECT * FROM airports ORDER BY city ASC');
        airportCache = airports;
        airportCacheTime = Date.now();
        res.json({ success: true, airports });
    } catch (e) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Serve Static Frontend
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to Search/Home if directly accessed
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Catch-all to 404.html
app.use((req, res) => {
    if (req.path.startsWith('/api')) {
        res.status(404).json({ success: false, message: 'API route not found' });
    } else {
        res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('=== GLOBAL ERROR ===');
    console.error('URL:', req.method, req.originalUrl);
    console.error('Error:', err.message);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
});

// --- DB Connection Health Check ---
const db = require('./models/db');
async function checkDbConnection() {
    try {
        await db.query('SELECT 1');
        console.log('✓ Database connection verified');
    } catch (err) {
        console.error('✗ Database connection FAILED:', err.message);
        console.error('  Check DB_HOST, DB_USER, DB_PASS, DB_NAME in .env');
    }
}

app.listen(PORT, async () => {
    console.log(`SkyScout server running on http://localhost:${PORT}`);
    await checkDbConnection();
});
