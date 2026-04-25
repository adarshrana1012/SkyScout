-- =============================================
-- SkyScout Schema Upgrade Migration
-- Adds: passengers, seats, pricing_rules, crew, flight_crew
-- Modifies: flights, tickets
-- Adds: performance indexes
-- =============================================
USE skyscout_db;

-- =============================================
-- TABLE: passengers (separate from users)
-- =============================================
CREATE TABLE IF NOT EXISTS passengers (
  passenger_id  INT AUTO_INCREMENT PRIMARY KEY,
  booking_id    INT NOT NULL,
  name          VARCHAR(100) NOT NULL,
  age           INT,
  gender        ENUM('M','F','other'),
  passport_no   VARCHAR(20),
  nationality   VARCHAR(60),
  FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) 
    ON DELETE CASCADE
);

-- =============================================
-- TABLE: pricing_rules (dynamic pricing)
-- =============================================
CREATE TABLE IF NOT EXISTS pricing_rules (
  rule_id           INT AUTO_INCREMENT PRIMARY KEY,
  occupancy_min     INT NOT NULL,
  occupancy_max     INT NOT NULL,
  price_multiplier  DECIMAL(4,2) NOT NULL DEFAULT 1.00
);

INSERT IGNORE INTO pricing_rules (rule_id, occupancy_min, occupancy_max, price_multiplier) VALUES
(1, 0,  30,  0.90),
(2, 31, 60,  1.00),
(3, 61, 80,  1.15),
(4, 81, 95,  1.30),
(5, 96, 100, 1.50);

-- =============================================
-- TABLE: crew
-- =============================================
CREATE TABLE IF NOT EXISTS crew (
  crew_id     INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  role        ENUM('pilot','co-pilot','cabin_crew') NOT NULL,
  license_no  VARCHAR(30),
  airline_id  INT NOT NULL,
  FOREIGN KEY (airline_id) REFERENCES airlines(airline_id)
);

CREATE TABLE IF NOT EXISTS flight_crew (
  flight_id  INT NOT NULL,
  crew_id    INT NOT NULL,
  PRIMARY KEY (flight_id, crew_id),
  FOREIGN KEY (flight_id) REFERENCES flights(flight_id),
  FOREIGN KEY (crew_id) REFERENCES crew(crew_id)
);

-- =============================================
-- Schema Modifications to flights
-- =============================================
-- Add class-specific seat tracking (ignore if already exists)
SET @col_exists = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'skyscout_db' AND TABLE_NAME = 'flights' AND COLUMN_NAME = 'economy_available');
SET @sql = IF(@col_exists = 0, 
  'ALTER TABLE flights ADD COLUMN economy_available INT NOT NULL DEFAULT 0, ADD COLUMN business_available INT NOT NULL DEFAULT 0', 
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Backfill from aircraft data
UPDATE flights f
JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
SET f.economy_available = ac.economy_seats,
    f.business_available = ac.business_seats;

-- =============================================
-- Modify tickets: widen PNR, add dob
-- =============================================
SET @col_exists2 = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'skyscout_db' AND TABLE_NAME = 'tickets' AND COLUMN_NAME = 'dob');
SET @sql2 = IF(@col_exists2 = 0, 
  'ALTER TABLE tickets ADD COLUMN dob DATE DEFAULT NULL', 
  'SELECT 1');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

ALTER TABLE tickets MODIFY COLUMN pnr VARCHAR(15) UNIQUE NOT NULL;

-- =============================================
-- TABLE: seats (per-flight seat inventory)
-- Must come after tickets modification
-- =============================================
CREATE TABLE IF NOT EXISTS seats (
  seat_id       INT AUTO_INCREMENT PRIMARY KEY,
  flight_id     INT NOT NULL,
  seat_number   VARCHAR(4) NOT NULL,
  class         ENUM('economy','business') NOT NULL,
  status        ENUM('available','booked','blocked') DEFAULT 'available',
  ticket_id     INT DEFAULT NULL,
  UNIQUE(flight_id, seat_number),
  FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE,
  FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id) ON DELETE SET NULL
);

-- Add seat_id FK to tickets (if not exists)
SET @col_exists3 = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_SCHEMA = 'skyscout_db' AND TABLE_NAME = 'tickets' AND COLUMN_NAME = 'seat_id');
SET @sql3 = IF(@col_exists3 = 0, 
  'ALTER TABLE tickets ADD COLUMN seat_id INT DEFAULT NULL, ADD FOREIGN KEY (seat_id) REFERENCES seats(seat_id)', 
  'SELECT 1');
PREPARE stmt3 FROM @sql3;
EXECUTE stmt3;
DEALLOCATE PREPARE stmt3;

-- =============================================
-- Performance Indexes
-- =============================================
CREATE INDEX idx_seats_flight_class ON seats(flight_id, class, status);
CREATE INDEX idx_flights_route_date ON flights(source_airport_id, dest_airport_id, departure_time);
CREATE INDEX idx_bookings_status ON bookings(status, booking_date);
CREATE INDEX idx_passengers_booking ON passengers(booking_id);
CREATE INDEX idx_flight_search_composite ON flights(source_airport_id, dest_airport_id, departure_time, status, available_seats);

-- =============================================
-- Seed crew data for demo
-- =============================================
INSERT INTO crew (name, role, license_no, airline_id) VALUES
('Capt. Rajesh Sharma',   'pilot',       'DGCA-P-4521',  1),
('FO Priya Nair',         'co-pilot',    'DGCA-P-6782',  1),
('Anita Desai',           'cabin_crew',  NULL,            1),
('Capt. Vikram Singh',    'pilot',       'DGCA-P-3310',  2),
('FO Meera Joshi',        'co-pilot',    'DGCA-P-7891',  2),
('Ravi Kumar',            'cabin_crew',  NULL,            2),
('Capt. Arun Patel',      'pilot',       'DGCA-P-2245',  3),
('FO Sneha Reddy',        'co-pilot',    'DGCA-P-5567',  3),
('Divya Menon',           'cabin_crew',  NULL,            3),
('Capt. Suresh Iyer',     'pilot',       'DGCA-P-1198',  4),
('FO Kavitha Rao',        'co-pilot',    'DGCA-P-8834',  4),
('Pooja Verma',           'cabin_crew',  NULL,            4);

-- Assign crew to first few flights
INSERT INTO flight_crew (flight_id, crew_id) VALUES
(1, 1), (1, 2), (1, 3),
(2, 4), (2, 5), (2, 6),
(3, 7), (3, 8), (3, 9),
(4, 10), (4, 11), (4, 12),
(16, 1), (16, 2), (16, 3),
(17, 4), (17, 5), (17, 6);

-- Seed passenger data from existing bookings
INSERT INTO passengers (booking_id, name, age, gender, nationality) VALUES
(1, 'Test User',         28, 'M', 'Indian'),
(2, 'Test User',         28, 'M', 'Indian'),
(2, 'Travel Companion',  25, 'F', 'Indian'),
(3, 'Test User',         28, 'M', 'Indian');

SELECT '✓ Schema upgrade completed successfully!' AS result;
