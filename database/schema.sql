-- SkyScout Database Schema Definition
CREATE DATABASE IF NOT EXISTS skyscout_db;
USE skyscout_db;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    phone VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. airlines
CREATE TABLE IF NOT EXISTS airlines (
    airline_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    iata_code CHAR(2) NOT NULL,
    country VARCHAR(80) NOT NULL,
    logo_url VARCHAR(255)
);

-- 3. airports
CREATE TABLE IF NOT EXISTS airports (
    airport_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    iata_code CHAR(3) NOT NULL,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(80) NOT NULL
);

-- 4. aircraft
CREATE TABLE IF NOT EXISTS aircraft (
    aircraft_id INT AUTO_INCREMENT PRIMARY KEY,
    model VARCHAR(100) NOT NULL,
    total_seats INT NOT NULL,
    economy_seats INT NOT NULL,
    business_seats INT NOT NULL
);

-- 5. flights
CREATE TABLE IF NOT EXISTS flights (
    flight_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_number VARCHAR(10) NOT NULL,
    airline_id INT NOT NULL,
    source_airport_id INT NOT NULL,
    dest_airport_id INT NOT NULL,
    aircraft_id INT NOT NULL,
    departure_time DATETIME NOT NULL,
    arrival_time DATETIME NOT NULL,
    fare_economy DECIMAL(10,2) NOT NULL,
    fare_business DECIMAL(10,2) NOT NULL,
    available_seats INT NOT NULL,
    status ENUM('scheduled', 'delayed', 'cancelled') DEFAULT 'scheduled',
    -- #17: ON DELETE RESTRICT prevents accidental deletion of flights with bookings/financial records
    FOREIGN KEY (airline_id) REFERENCES airlines(airline_id) ON DELETE CASCADE,
    FOREIGN KEY (source_airport_id) REFERENCES airports(airport_id) ON DELETE CASCADE,
    FOREIGN KEY (dest_airport_id) REFERENCES airports(airport_id) ON DELETE CASCADE,
    FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id) ON DELETE CASCADE
);

-- 6. bookings
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    flight_id INT NOT NULL,
    booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2) NOT NULL,
    class ENUM('economy', 'business') NOT NULL,
    status ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
    num_passengers INT NOT NULL,
    -- #9: Removed UNIQUE(user_id, flight_id) to allow rebooking after cancellation.
    -- #17: ON DELETE RESTRICT prevents silent deletion of financial records
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE RESTRICT
);

-- 7. tickets
CREATE TABLE IF NOT EXISTS tickets (
    ticket_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    passenger_name VARCHAR(100) NOT NULL,
    seat_number VARCHAR(6),
    pnr VARCHAR(10) UNIQUE NOT NULL,
    issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- 8. payments
CREATE TABLE IF NOT EXISTS payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(100),
    paid_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- 9. flight_status_log
-- #16: Use same ENUM as flights.status for consistency
CREATE TABLE IF NOT EXISTS flight_status_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_id INT NOT NULL,
    status ENUM('scheduled', 'delayed', 'cancelled') NOT NULL,
    reason TEXT,
    delay_minutes INT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE
);

-- #14: Indexes on foreign keys and search columns
ALTER TABLE flights ADD INDEX idx_flights_source (source_airport_id);
ALTER TABLE flights ADD INDEX idx_flights_dest (dest_airport_id);
ALTER TABLE flights ADD INDEX idx_flights_departure (departure_time);
ALTER TABLE flights ADD INDEX idx_flights_status (status);
ALTER TABLE bookings ADD INDEX idx_bookings_user (user_id);
ALTER TABLE bookings ADD INDEX idx_bookings_flight (flight_id);
ALTER TABLE tickets ADD INDEX idx_tickets_booking (booking_id);
ALTER TABLE flight_status_log ADD INDEX idx_fsl_flight (flight_id);

-- Triggers

DELIMITER $$
CREATE TRIGGER before_booking_insert
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
    DECLARE current_seats INT;
    SELECT available_seats INTO current_seats FROM flights WHERE flight_id = NEW.flight_id;
    IF current_seats < NEW.num_passengers THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough seats';
    END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER after_booking_insert
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
    UPDATE flights 
    SET available_seats = available_seats - NEW.num_passengers 
    WHERE flight_id = NEW.flight_id;
END$$
DELIMITER ;

-- Stored Procedures

DELIMITER $$
-- #15: Include delayed flights in search (they are still bookable)
CREATE PROCEDURE SearchFlights(IN src CHAR(3), IN dst CHAR(3), IN travel_date DATE)
BEGIN
    SELECT f.*, al.name AS airline_name, a_src.city AS source_city, a_dst.city AS dest_city
    FROM flights f
    JOIN airlines al ON f.airline_id = al.airline_id
    JOIN airports a_src ON f.source_airport_id = a_src.airport_id
    JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
    WHERE a_src.iata_code = src 
      AND a_dst.iata_code = dst 
      AND DATE(f.departure_time) = travel_date
      AND f.status IN ('scheduled', 'delayed')
      AND f.available_seats > 0;
END$$
DELIMITER ;
