USE skyscout_db;

-- Clear existing data (in correct order to prevent FK constraint failures)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE flight_status_log;
TRUNCATE TABLE payments;
TRUNCATE TABLE tickets;
TRUNCATE TABLE bookings;
TRUNCATE TABLE flights;
TRUNCATE TABLE aircraft;
TRUNCATE TABLE airports;
TRUNCATE TABLE airlines;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users
-- password is 'Test@1234' for both
INSERT INTO users (user_id, name, email, password_hash, role, phone) VALUES
(1, 'Admin User', 'admin@skyscout.com', '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'admin', '9876543210'),
(2, 'Test User', 'test@user.com', '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '1234567890');

-- 2. Airlines
INSERT INTO airlines (airline_id, name, iata_code, country, logo_url) VALUES
(1, 'Air India', 'AI', 'India', '/images/airlines/ai.png'),
(2, 'IndiGo', '6E', 'India', '/images/airlines/6e.png'),
(3, 'SpiceJet', 'SG', 'India', '/images/airlines/sg.png'),
(4, 'Vistara', 'UK', 'India', '/images/airlines/uk.png'),
(5, 'GoAir', 'G8', 'India', '/images/airlines/g8.png');

-- 3. Airports
INSERT INTO airports (airport_id, name, iata_code, city, country) VALUES
(1, 'Chhatrapati Shivaji Maharaj International Airport', 'BOM', 'Mumbai', 'India'),
(2, 'Indira Gandhi International Airport', 'DEL', 'Delhi', 'India'),
(3, 'Kempegowda International Airport', 'BLR', 'Bangalore', 'India'),
(4, 'Rajiv Gandhi International Airport', 'HYD', 'Hyderabad', 'India'),
(5, 'Chennai International Airport', 'MAA', 'Chennai', 'India'),
(6, 'Netaji Subhas Chandra Bose International Airport', 'CCU', 'Kolkata', 'India'),
(7, 'Cochin International Airport', 'COK', 'Kochi', 'India'),
(8, 'Sardar Vallabhbhai Patel International Airport', 'AMD', 'Ahmedabad', 'India');

-- 4. Aircraft
INSERT INTO aircraft (aircraft_id, model, total_seats, economy_seats, business_seats) VALUES
(1, 'Boeing 737', 180, 160, 20),
(2, 'Airbus A320', 160, 140, 20),
(3, 'Boeing 787', 256, 216, 40),
(4, 'ATR 72', 70, 70, 0);

-- 5. Flights
-- Generate 15 flights with times relative to CURRENT_DATE so they remain valid in the future
INSERT INTO flights (flight_id, flight_number, airline_id, source_airport_id, dest_airport_id, aircraft_id, departure_time, arrival_time, fare_economy, fare_business, available_seats, status) VALUES
(1, 'AI-101', 1, 1, 2, 3, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 12 HOUR, 5000.00, 15000.00, 256, 'scheduled'),
(2, '6E-202', 2, 2, 1, 2, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 16 HOUR, 4500.00, 12000.00, 160, 'scheduled'),
(3, 'SG-303', 3, 3, 4, 1, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 9 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 10 HOUR, 3000.00, 9000.00, 180, 'scheduled'),
(4, 'UK-404', 4, 1, 3, 2, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 17 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 18 HOUR + INTERVAL 30 MINUTE, 4000.00, 11000.00, 160, 'scheduled'),
(5, 'G8-505', 5, 2, 5, 2, DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 14 HOUR, 4200.00, 11500.00, 160, 'scheduled'),
(6, 'AI-606', 1, 1, 5, 3, DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 7 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 9 HOUR, 5500.00, 16000.00, 256, 'scheduled'),
(7, '6E-707', 2, 6, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY) + INTERVAL 16 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY) + INTERVAL 18 HOUR + INTERVAL 15 MINUTE, 4800.00, 12500.00, 160, 'scheduled'),
(8, 'SG-808', 3, 4, 1, 1, DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY) + INTERVAL 20 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY) + INTERVAL 21 HOUR + INTERVAL 30 MINUTE, 3500.00, 9500.00, 180, 'scheduled'),
(9, 'UK-909', 4, 2, 3, 2, DATE_ADD(CURRENT_DATE, INTERVAL 5 DAY) + INTERVAL 8 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 5 DAY) + INTERVAL 10 HOUR + INTERVAL 45 MINUTE, 5200.00, 14000.00, 160, 'scheduled'),
(10, 'G8-111', 5, 7, 3, 4, DATE_ADD(CURRENT_DATE, INTERVAL 5 DAY) + INTERVAL 13 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 5 DAY) + INTERVAL 14 HOUR + INTERVAL 15 MINUTE, 2500.00, 0.00, 70, 'scheduled'),
(11, 'AI-222', 1, 8, 1, 2, DATE_ADD(CURRENT_DATE, INTERVAL 6 DAY) + INTERVAL 15 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 6 DAY) + INTERVAL 16 HOUR, 3000.00, 8500.00, 160, 'scheduled'),
(12, '6E-333', 2, 2, 8, 2, DATE_ADD(CURRENT_DATE, INTERVAL 6 DAY) + INTERVAL 19 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 6 DAY) + INTERVAL 20 HOUR + INTERVAL 30 MINUTE, 3200.00, 8800.00, 160, 'delayed'),
(13, 'SG-444', 3, 5, 4, 4, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY) + INTERVAL 6 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY) + INTERVAL 7 HOUR + INTERVAL 15 MINUTE, 2200.00, 0.00, 70, 'scheduled'),
(14, 'UK-555', 4, 3, 6, 2, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY) + INTERVAL 13 HOUR + INTERVAL 30 MINUTE, 5000.00, 13500.00, 160, 'scheduled'),
(15, 'AI-777', 1, 1, 2, 3, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY) + INTERVAL 18 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY) + INTERVAL 20 HOUR + INTERVAL 15 MINUTE, 5100.00, 15500.00, 256, 'scheduled');

-- 6. Bookings
-- user_id 2 (Test User) booking flight 1 and 2 and 4
INSERT INTO bookings (booking_id, user_id, flight_id, booking_date, total_amount, class, status, num_passengers) VALUES
(1, 2, 1, CURRENT_TIMESTAMP, 5000.00, 'economy', 'confirmed', 1),
(2, 2, 2, CURRENT_TIMESTAMP, 24000.00, 'business', 'confirmed', 2),
(3, 2, 4, CURRENT_TIMESTAMP, 4000.00, 'economy', 'confirmed', 1);

-- 7. Tickets
INSERT INTO tickets (ticket_id, booking_id, passenger_name, seat_number, pnr) VALUES
(1, 1, 'Test User', '12A', 'PNR100010'),
(2, 2, 'Test User', '1A', 'PNR200020'),
(3, 2, 'Travel Companion', '1B', 'PNR200021'),
(4, 3, 'Test User', '15C', 'PNR300030');

-- 8. Payments
INSERT INTO payments (payment_id, booking_id, amount, method, transaction_id) VALUES
(1, 1, 5000.00, 'Credit Card', 'TXN10001'),
(2, 2, 24000.00, 'Debit Card', 'TXN10002'),
(3, 3, 4000.00, 'UPI', 'TXN10003');

-- 9. flight_status_log
INSERT INTO flight_status_log (log_id, flight_id, status, reason, delay_minutes) VALUES
(1, 12, 'delayed', 'Air traffic congestion at BOM', 30);
USE skyscout_db;

-- Add a bunch of flights for BOM to DEL (1 to 2) and DEL to BOM (2 to 1) for the next 3 days
INSERT INTO flights (flight_number, airline_id, source_airport_id, dest_airport_id, aircraft_id, departure_time, arrival_time, fare_economy, fare_business, available_seats, status) VALUES
-- Day 0 (Today) BOM -> DEL
('AI-110', 1, 1, 2, 3, DATE_ADD(CURRENT_DATE, INTERVAL 6 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 8 HOUR), 4500.00, 14000.00, 256, 'scheduled'),
('6E-210', 2, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 9 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 11 HOUR), 4000.00, 12000.00, 160, 'scheduled'),
('UK-310', 4, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 14 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 16 HOUR), 5500.00, 16000.00, 160, 'scheduled'),
('SG-410', 3, 1, 2, 1, DATE_ADD(CURRENT_DATE, INTERVAL 18 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 20 HOUR), 3800.00, 11000.00, 180, 'scheduled'),
('6E-510', 2, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 21 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 23 HOUR), 3500.00, 10000.00, 160, 'delayed'),

-- Day 0 (Today) DEL -> BOM
('AI-111', 1, 2, 1, 3, DATE_ADD(CURRENT_DATE, INTERVAL 7 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 9 HOUR), 4600.00, 14500.00, 256, 'scheduled'),
('6E-211', 2, 2, 1, 2, DATE_ADD(CURRENT_DATE, INTERVAL 10 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 12 HOUR), 4100.00, 12500.00, 160, 'scheduled'),
('UK-311', 4, 2, 1, 2, DATE_ADD(CURRENT_DATE, INTERVAL 15 HOUR), DATE_ADD(CURRENT_DATE, INTERVAL 17 HOUR), 5600.00, 16500.00, 160, 'scheduled'),

-- Day 1 (Tomorrow) BOM -> DEL
('AI-112', 1, 1, 2, 3, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 6 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 8 HOUR, 4500.00, 14000.00, 256, 'scheduled'),
('6E-212', 2, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 9 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 11 HOUR, 4000.00, 12000.00, 160, 'scheduled'),
('UK-312', 4, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 13 HOUR, 5500.00, 16000.00, 160, 'scheduled'),
('6E-412', 2, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 16 HOUR, 4200.00, 12200.00, 160, 'scheduled'),
('SG-512', 3, 1, 2, 1, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 17 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 19 HOUR, 3800.00, 11000.00, 180, 'scheduled'),
('AI-612', 1, 1, 2, 3, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 20 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 22 HOUR, 4800.00, 15000.00, 256, 'scheduled'),

-- Day 2 (Day after Tomorrow) BOM -> DEL
('AI-113', 1, 1, 2, 3, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 6 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 8 HOUR, 4500.00, 14000.00, 256, 'scheduled'),
('6E-213', 2, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 9 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 11 HOUR, 4000.00, 12000.00, 160, 'scheduled'),
('UK-313', 4, 1, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 16 HOUR, 5500.00, 16000.00, 160, 'scheduled'),
('SG-413', 3, 1, 2, 1, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 18 HOUR, DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 20 HOUR, 3800.00, 11000.00, 180, 'scheduled');

-- Fix missing economy_available and business_available seats
UPDATE flights f
JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
SET f.economy_available = ac.economy_seats,
    f.business_available = ac.business_seats
WHERE f.economy_available = 0 AND f.business_available = 0;
