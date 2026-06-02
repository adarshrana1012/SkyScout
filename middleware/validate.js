/**
 * Input Validation & Sanitization Middleware (#5)
 * - Strips HTML tags from all string inputs to prevent stored XSS
 * - Validates fields declaratively per route
 */

// Strip HTML tags from a string
function stripTags(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/<[^>]*>/g, '').trim();
}

// Recursively sanitize all string values in an object
function sanitizeObject(obj) {
    if (typeof obj === 'string') return stripTags(obj);
    if (Array.isArray(obj)) return obj.map(sanitizeObject);
    if (obj && typeof obj === 'object') {
        const clean = {};
        for (const key of Object.keys(obj)) {
            clean[key] = sanitizeObject(obj[key]);
        }
        return clean;
    }
    return obj;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,20}$/;

// --- Route-specific validators ---

function validateRegister(req, res, next) {
    req.body = sanitizeObject(req.body);
    const { name, email, password, phone } = req.body;

    if (!name || name.length < 2) {
        return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });
    }
    if (!email || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ success: false, message: 'A valid email is required' });
    }
    if (!password || password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    if (phone && !PHONE_REGEX.test(phone)) {
        return res.status(400).json({ success: false, message: 'Invalid phone number format' });
    }
    next();
}

function validateLogin(req, res, next) {
    req.body = sanitizeObject(req.body);
    const { email, password } = req.body;

    if (!email || !EMAIL_REGEX.test(email)) {
        return res.status(400).json({ success: false, message: 'A valid email is required' });
    }
    if (!password || password.length === 0) {
        return res.status(400).json({ success: false, message: 'Password is required' });
    }
    next();
}

function validateBooking(req, res, next) {
    req.body = sanitizeObject(req.body);
    const { flight_id, class: travelClass, num_passengers, passengers } = req.body;

    if (!flight_id || isNaN(Number(flight_id))) {
        return res.status(400).json({ success: false, message: 'Valid flight_id is required' });
    }
    if (!['economy', 'business'].includes(travelClass)) {
        return res.status(400).json({ success: false, message: 'Class must be economy or business' });
    }
    if (!num_passengers || !Number.isInteger(num_passengers) || num_passengers < 1 || num_passengers > 9) {
        return res.status(400).json({ success: false, message: 'num_passengers must be an integer between 1 and 9' });
    }
    if (!Array.isArray(passengers) || passengers.length !== num_passengers) {
        return res.status(400).json({ success: false, message: 'passengers array must match num_passengers' });
    }
    for (let i = 0; i < passengers.length; i++) {
        const p = passengers[i];
        if (!p.name || p.name.length < 2) {
            return res.status(400).json({ success: false, message: `Passenger ${i + 1} name must be at least 2 characters` });
        }
        if (p.age && (isNaN(p.age) || p.age < 1 || p.age > 120)) {
            return res.status(400).json({ success: false, message: `Passenger ${i+1}: invalid age` });
        }
        if (p.gender && !['M','F','other'].includes(p.gender)) {
            return res.status(400).json({ success: false, message: `Passenger ${i+1}: gender must be M, F or other` });
        }
    }
    next();
}

module.exports = { validateRegister, validateLogin, validateBooking };
