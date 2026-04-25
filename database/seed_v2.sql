-- =============================================
-- SkyScout Realistic Seed Data Migration
-- Adds: 5 airlines, 6 airports, 12 flights, 15 users, 15 bookings, tickets, passengers
-- =============================================
USE skyscout_db;

-- =============================================
-- 1. New Airlines (IDs 6-10)
-- =============================================
INSERT INTO airlines (airline_id, name, iata_code, country, logo_url) VALUES
(6,  'Emirates',            'EK', 'UAE',       NULL),
(7,  'Singapore Airlines',  'SQ', 'Singapore', NULL),
(8,  'Lufthansa',           'LH', 'Germany',   NULL),
(9,  'Air Arabia',          'G9', 'UAE',       NULL),
(10, 'Akasa Air',           'QP', 'India',     NULL);

-- =============================================
-- 2. New Airports (IDs 9-14)
-- =============================================
INSERT INTO airports (airport_id, name, iata_code, city, country) VALUES
(9,  'Goa International Airport',        'GOI', 'Goa',       'India'),
(10, 'Jaipur International Airport',      'JAI', 'Jaipur',    'India'),
(11, 'Lal Bahadur Shastri Airport',       'VNS', 'Varanasi',  'India'),
(12, 'Bagdogra Airport',                  'IXB', 'Siliguri',  'India'),
(13, 'Dubai International Airport',       'DXB', 'Dubai',     'UAE'),
(14, 'Changi Airport',                    'SIN', 'Singapore', 'Singapore');

-- =============================================
-- 3. New Flights (IDs 34-45)
-- =============================================
INSERT INTO flights 
  (flight_id, flight_number, airline_id, source_airport_id, dest_airport_id,
   aircraft_id, departure_time, arrival_time, 
   fare_economy, fare_business, available_seats, economy_available, business_available, status)
VALUES
-- BOM-GOI (Mumbai to Goa, short hop)
(34, 'QP-601', 10, 1, 9,  2,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 7 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 8 HOUR,
 2200.00, 6500.00, 150, 140, 20, 'scheduled'),

(35, 'AI-601', 1, 1, 9,  2,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 11 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 12 HOUR,
 2500.00, 7000.00, 160, 140, 20, 'scheduled'),

-- DEL-JAI (Delhi to Jaipur)
(36, '6E-801', 2, 2, 10, 4,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 9 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 10 HOUR,
 1800.00, 0.00, 70, 70, 0, 'scheduled'),

-- BLR-HYD (Bangalore to Hyderabad)
(37, 'SG-901', 3, 3, 4,  1,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 14 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 15 HOUR,
 2200.00, 6000.00, 175, 160, 20, 'scheduled'),

-- CCU-DEL (Kolkata to Delhi)
(38, 'AI-1001', 1, 6, 2, 3,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 6 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 9 HOUR,
 5500.00, 16000.00, 250, 216, 40, 'scheduled'),

-- COK-BOM (Kochi to Mumbai)
(39, 'UK-1101', 4, 7, 1, 2,
 DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 16 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 18 HOUR,
 3800.00, 11000.00, 155, 140, 20, 'delayed'),

-- BOM-DXB (Mumbai to Dubai - international)
(40, 'EK-501', 6, 1, 13, 3,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 23 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 1 HOUR,
 12000.00, 45000.00, 250, 216, 40, 'scheduled'),

-- DEL-DXB (Delhi to Dubai)
(41, 'EK-502', 6, 2, 13, 3,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 21 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 23 HOUR,
 11500.00, 43000.00, 248, 216, 40, 'scheduled'),

-- MAA-SIN (Chennai to Singapore)
(42, 'SQ-401', 7, 5, 14, 3,
 DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY) + INTERVAL 8 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY) + INTERVAL 16 HOUR,
 18000.00, 75000.00, 256, 216, 40, 'scheduled'),

-- AMD-DEL (Ahmedabad to Delhi)
(43, '6E-901', 2, 8, 2,  2,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 7 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY) + INTERVAL 9 HOUR,
 3200.00, 9000.00, 160, 140, 20, 'scheduled'),

-- AMD-BOM (Ahmedabad to Mumbai)
(44, 'SG-1201', 3, 8, 1, 1,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 10 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 2 DAY) + INTERVAL 11 HOUR,
 2900.00, 8500.00, 178, 160, 20, 'scheduled'),

-- VNS-DEL (Varanasi to Delhi)
(45, 'AI-VNS1', 1, 11, 2, 4,
 DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 12 HOUR,
 DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY) + INTERVAL 13 HOUR,
 3500.00, 0.00, 68, 70, 0, 'scheduled');

-- =============================================
-- 4. Realistic Users (IDs 7-21) — password: Test@1234
-- =============================================
INSERT INTO users (user_id, name, email, password_hash, role, phone) VALUES
(7,  'Priya Sharma',    'priya.sharma@gmail.com',     '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501001'),
(8,  'Rahul Mehta',     'rahul.mehta@yahoo.com',      '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501002'),
(9,  'Ananya Krishnan', 'ananya.k@outlook.com',       '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501003'),
(10, 'Vikram Nair',     'vikram.nair@gmail.com',      '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501004'),
(11, 'Sneha Patel',     'sneha.patel@gmail.com',      '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501005'),
(12, 'Arjun Reddy',     'arjun.reddy@hotmail.com',    '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501006'),
(13, 'Meera Joshi',     'meera.joshi@gmail.com',      '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501007'),
(14, 'Karthik Iyer',    'karthik.iyer@gmail.com',     '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501008'),
(15, 'Divya Singh',     'divya.singh@rediffmail.com', '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501009'),
(16, 'Rohan Gupta',     'rohan.gupta@gmail.com',      '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501010'),
(17, 'Kavitha Nair',    'kavitha.nair@gmail.com',     '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501011'),
(18, 'Suresh Babu',     'suresh.babu@gmail.com',      '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501012'),
(19, 'Pooja Agarwal',   'pooja.agarwal@gmail.com',    '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501013'),
(20, 'Nikhil Desai',    'nikhil.desai@gmail.com',     '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501014'),
(21, 'Lakshmi Pillai',  'lakshmi.pillai@gmail.com',   '$2b$10$tEMNfWcH4umK2ySw7vBrIe6uFoxO1iKYAmTrTrBih/5TKBA5ELzDW', 'user', '9876501015');

-- =============================================
-- 5. Bookings (IDs 4-18) — spread across users & flights
-- Note: after_booking_insert trigger will auto-deduct seats
-- =============================================
INSERT INTO bookings
  (booking_id, user_id, flight_id, booking_date, total_amount, class, status, num_passengers)
VALUES
(4,  7,  16, DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), 9000.00,  'economy',  'confirmed', 2),
(5,  8,  17, DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), 4000.00,  'economy',  'confirmed', 1),
(6,  9,  3,  DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), 9000.00,  'business', 'confirmed', 1),
(7,  10, 6,  DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), 11000.00, 'economy',  'completed', 2),
(8,  11, 7,  DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), 4800.00,  'economy',  'confirmed', 1),
(9,  12, 8,  DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), 3500.00,  'economy',  'cancelled', 1),
(10, 13, 9,  DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), 14000.00, 'business', 'confirmed', 1),
(11, 14, 10, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 2500.00,  'economy',  'confirmed', 1),
(12, 15, 11, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 6000.00,  'economy',  'confirmed', 2),
(13, 16, 14, CURRENT_DATE,                           13500.00, 'business', 'confirmed', 1),
(14, 17, 15, CURRENT_DATE,                           10200.00, 'economy',  'confirmed', 2),
(15, 18, 34, CURRENT_DATE,                           4400.00,  'economy',  'confirmed', 2),
(16, 19, 40, CURRENT_DATE,                           24000.00, 'economy',  'confirmed', 2),
(17, 20, 41, CURRENT_DATE,                           43000.00, 'business', 'confirmed', 1),
(18, 21, 42, CURRENT_DATE,                           36000.00, 'economy',  'confirmed', 2);

-- =============================================
-- 6. Tickets for each booking above
-- =============================================
INSERT INTO tickets (ticket_id, booking_id, passenger_name, seat_number, pnr) VALUES
-- Booking 4 (Priya, 2 pax)
(5,  4,  'Priya Sharma',    '14A', 'SKY-PR7A01SH'),
(6,  4,  'Amit Sharma',     '14B', 'SKY-AM7B02SH'),
-- Booking 5 (Rahul, 1 pax)
(7,  5,  'Rahul Mehta',     '22C', 'SKY-RA8C03ME'),
-- Booking 6 (Ananya, 1 pax)
(8,  6,  'Ananya Krishnan', '2A',  'SKY-AN9A04KR'),
-- Booking 7 (Vikram, 2 pax)
(9,  7,  'Vikram Nair',     '8D',  'SKY-VK10D5NA'),
(10, 7,  'Meena Nair',      '8E',  'SKY-MN10E6NA'),
-- Booking 8 (Sneha, 1 pax)
(11, 8,  'Sneha Patel',     '16F', 'SKY-SN11F7PA'),
-- Booking 9 (Arjun, cancelled — still has ticket record)
(12, 9,  'Arjun Reddy',     '20A', 'SKY-AR12A8RE'),
-- Booking 10 (Meera, 1 pax business)
(13, 10, 'Meera Joshi',     '3B',  'SKY-MJ13B9JO'),
-- Booking 11 (Karthik, 1 pax)
(14, 11, 'Karthik Iyer',    '25D', 'SKY-KI14D0IY'),
-- Booking 12 (Divya, 2 pax)
(15, 12, 'Divya Singh',     '10A', 'SKY-DS15A1SI'),
(16, 12, 'Rajan Singh',     '10B', 'SKY-RS15B2SI'),
-- Booking 13 (Rohan, business)
(17, 13, 'Rohan Gupta',     '1A',  'SKY-RG16A3GU'),
-- Booking 14 (Kavitha, 2 pax)
(18, 14, 'Kavitha Nair',    '18C', 'SKY-KN17C4NA'),
(19, 14, 'Sanjay Nair',     '18D', 'SKY-SN17D5NA'),
-- Booking 15 (Suresh, 2 pax — Goa trip)
(20, 15, 'Suresh Babu',     '7A',  'SKY-SB18A6BA'),
(21, 15, 'Revathi Babu',    '7B',  'SKY-RB18B7BA'),
-- Booking 16 (Pooja, 2 pax — Dubai)
(22, 16, 'Pooja Agarwal',   '12A', 'SKY-PA19A8AG'),
(23, 16, 'Nitin Agarwal',   '12B', 'SKY-NA19B9AG'),
-- Booking 17 (Nikhil, 1 pax — Dubai business)
(24, 17, 'Nikhil Desai',    '2C',  'SKY-ND20C0DE'),
-- Booking 18 (Lakshmi, 2 pax — Singapore)
(25, 18, 'Lakshmi Pillai',  '15A', 'SKY-LP21A1PI'),
(26, 18, 'Ganesh Pillai',   '15B', 'SKY-GP21B2PI');

-- =============================================
-- 7. Payments for each booking
-- =============================================
INSERT INTO payments (booking_id, amount, method, transaction_id) VALUES
(4,  9000.00,  'UPI',         'UPI_PAY_2026042301'),
(5,  4000.00,  'Credit Card', 'CC_PAY_2026042302'),
(6,  9000.00,  'Net Banking', 'NB_PAY_2026042203'),
(7,  11000.00, 'Debit Card',  'DC_PAY_2026042004'),
(8,  4800.00,  'UPI',         'UPI_PAY_2026042105'),
(9,  3500.00,  'Credit Card', 'CC_PAY_2026042206'),
(9,  -3500.00, 'refund',      'REF_2026042207'),
(10, 14000.00, 'Net Banking', 'NB_PAY_2026042308'),
(11, 2500.00,  'UPI',         'UPI_PAY_2026042409'),
(12, 6000.00,  'Debit Card',  'DC_PAY_2026042410'),
(13, 13500.00, 'Credit Card', 'CC_PAY_2026042511'),
(14, 10200.00, 'UPI',         'UPI_PAY_2026042512'),
(15, 4400.00,  'UPI',         'UPI_PAY_2026042513'),
(16, 24000.00, 'Credit Card', 'CC_PAY_2026042514'),
(17, 43000.00, 'Net Banking', 'NB_PAY_2026042515'),
(18, 36000.00, 'Debit Card',  'DC_PAY_2026042516');

-- =============================================
-- 8. Passengers table entries (3NF)
-- =============================================
INSERT INTO passengers (booking_id, name, age, gender, passport_no, nationality) VALUES
(4,  'Priya Sharma',    29, 'F', NULL,        'Indian'),
(4,  'Amit Sharma',     32, 'M', NULL,        'Indian'),
(5,  'Rahul Mehta',     27, 'M', NULL,        'Indian'),
(6,  'Ananya Krishnan', 24, 'F', NULL,        'Indian'),
(7,  'Vikram Nair',     35, 'M', NULL,        'Indian'),
(7,  'Meena Nair',      33, 'F', NULL,        'Indian'),
(8,  'Sneha Patel',     26, 'F', NULL,        'Indian'),
(9,  'Arjun Reddy',     30, 'M', NULL,        'Indian'),
(10, 'Meera Joshi',     28, 'F', NULL,        'Indian'),
(11, 'Karthik Iyer',    31, 'M', NULL,        'Indian'),
(12, 'Divya Singh',     22, 'F', NULL,        'Indian'),
(12, 'Rajan Singh',     50, 'M', NULL,        'Indian'),
(13, 'Rohan Gupta',     34, 'M', NULL,        'Indian'),
(14, 'Kavitha Nair',    27, 'F', NULL,        'Indian'),
(14, 'Sanjay Nair',     55, 'M', NULL,        'Indian'),
(15, 'Suresh Babu',     40, 'M', NULL,        'Indian'),
(15, 'Revathi Babu',    38, 'F', NULL,        'Indian'),
(16, 'Pooja Agarwal',   25, 'F', 'J8542190',  'Indian'),
(16, 'Nitin Agarwal',   28, 'M', 'K9321087',  'Indian'),
(17, 'Nikhil Desai',    33, 'M', 'L7654321',  'Indian'),
(18, 'Lakshmi Pillai',  29, 'F', 'M1234567',  'Indian'),
(18, 'Ganesh Pillai',   31, 'M', 'N7654321',  'Indian');

-- =============================================
-- 9. More crew for new airlines
-- =============================================
INSERT INTO crew (name, role, license_no, airline_id) VALUES
('Capt. Ahmed Al-Rashid', 'pilot',      'UAE-P-1001', 6),
('FO Sarah Khan',         'co-pilot',   'UAE-P-1002', 6),
('Fatima Hussain',        'cabin_crew', NULL,          6),
('Capt. Tan Wei Ming',   'pilot',      'SG-P-2001',  7),
('FO Li Mei',             'co-pilot',   'SG-P-2002',  7),
('Capt. Ravi Verma',     'pilot',      'DGCA-P-9901', 10),
('FO Neha Tiwari',       'co-pilot',   'DGCA-P-9902', 10);

-- Assign crew to new flights
INSERT INTO flight_crew (flight_id, crew_id) VALUES
(34, 18), (34, 19),
(40, 13), (40, 14), (40, 15),
(41, 13), (41, 14), (41, 15),
(42, 16), (42, 17);

-- =============================================
-- 10. Flight status log entries
-- =============================================
INSERT INTO flight_status_log (flight_id, status, reason, delay_minutes) VALUES
(39, 'delayed', 'Heavy rainfall at Kochi airport', 45),
(20, 'delayed', 'Late arrival of incoming aircraft at BOM', 30),
(38, 'scheduled', 'Normal operations resumed', 0);

SELECT '✓ Realistic seed data loaded successfully!' AS result;
SELECT CONCAT(
  'Stats: ',
  (SELECT COUNT(*) FROM users), ' users, ',
  (SELECT COUNT(*) FROM airlines), ' airlines, ',
  (SELECT COUNT(*) FROM airports), ' airports, ',
  (SELECT COUNT(*) FROM flights), ' flights, ',
  (SELECT COUNT(*) FROM bookings), ' bookings, ',
  (SELECT COUNT(*) FROM tickets), ' tickets, ',
  (SELECT COUNT(*) FROM passengers), ' passengers, ',
  (SELECT COUNT(*) FROM crew), ' crew'
) AS summary;
