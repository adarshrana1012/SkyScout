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
    economy_available INT NOT NULL,
    business_available INT NOT NULL,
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
CREATE TABLE IF NOT EXISTS flight_status_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_id INT NOT NULL,
    status ENUM('scheduled', 'delayed', 'cancelled') NOT NULL,
    reason TEXT,
    delay_minutes INT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE
);

-- 10. passengers (separate from users — allows non-registered passengers)
CREATE TABLE IF NOT EXISTS passengers (
    passenger_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    age INT,
    gender ENUM('M','F','other'),
    passport_no VARCHAR(20),
    nationality VARCHAR(60),
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- 11. seats (per-flight seat inventory for seat selection & map)
CREATE TABLE IF NOT EXISTS seats (
    seat_id INT AUTO_INCREMENT PRIMARY KEY,
    flight_id INT NOT NULL,
    seat_number VARCHAR(4) NOT NULL,
    class ENUM('economy','business') NOT NULL,
    status ENUM('available','booked','blocked') DEFAULT 'available',
    ticket_id INT DEFAULT NULL,
    UNIQUE(flight_id, seat_number),
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id) ON DELETE CASCADE,
    FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id) ON DELETE SET NULL
);

-- 12. pricing_rules (dynamic pricing based on occupancy %)
CREATE TABLE IF NOT EXISTS pricing_rules (
    rule_id INT AUTO_INCREMENT PRIMARY KEY,
    occupancy_min INT NOT NULL,
    occupancy_max INT NOT NULL,
    price_multiplier DECIMAL(4,2) NOT NULL DEFAULT 1.00
);

-- 13. crew
CREATE TABLE IF NOT EXISTS crew (
    crew_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role ENUM('pilot','co-pilot','cabin_crew') NOT NULL,
    license_no VARCHAR(30),
    airline_id INT NOT NULL,
    FOREIGN KEY (airline_id) REFERENCES airlines(airline_id)
);

-- 14. flight_crew (many-to-many: flights <-> crew)
CREATE TABLE IF NOT EXISTS flight_crew (
    flight_id INT NOT NULL,
    crew_id INT NOT NULL,
    PRIMARY KEY (flight_id, crew_id),
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id),
    FOREIGN KEY (crew_id) REFERENCES crew(crew_id)
);

-- =============================================
-- Indexes: Foreign keys, search columns, composites
-- =============================================
ALTER TABLE flights ADD INDEX idx_flights_source (source_airport_id);
ALTER TABLE flights ADD INDEX idx_flights_dest (dest_airport_id);
ALTER TABLE flights ADD INDEX idx_flights_departure (departure_time);
ALTER TABLE flights ADD INDEX idx_flights_status (status);
ALTER TABLE bookings ADD INDEX idx_bookings_user (user_id);
ALTER TABLE bookings ADD INDEX idx_bookings_flight (flight_id);
ALTER TABLE tickets ADD INDEX idx_tickets_booking (booking_id);
ALTER TABLE flight_status_log ADD INDEX idx_fsl_flight (flight_id);

-- Performance indexes
CREATE INDEX idx_seats_flight_class ON seats(flight_id, class, status);
CREATE INDEX idx_flights_route_date ON flights(source_airport_id, dest_airport_id, departure_time);
CREATE INDEX idx_bookings_status ON bookings(status, booking_date);
CREATE INDEX idx_passengers_booking ON passengers(booking_id);
CREATE INDEX idx_flight_search_composite ON flights(source_airport_id, dest_airport_id, departure_time, status, available_seats);

-- Triggers

DELIMITER $$
DROP TRIGGER IF EXISTS before_booking_insert$$
CREATE TRIGGER before_booking_insert
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
  DECLARE v_avail_eco INT;
  DECLARE v_avail_biz INT;
  DECLARE v_status    VARCHAR(20);
  DECLARE v_dep_time  DATETIME;

  SELECT economy_available, business_available, status, departure_time
  INTO   v_avail_eco, v_avail_biz, v_status, v_dep_time
  FROM flights
  WHERE flight_id = NEW.flight_id;

  -- Cannot book cancelled flight
  IF v_status = 'cancelled' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot book a cancelled flight';
  END IF;

  -- Cannot book past flights
  IF v_dep_time <= NOW() THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot book a flight that has already departed';
  END IF;

  -- Class-specific seat check
  IF NEW.class = 'economy' AND v_avail_eco < NEW.num_passengers THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Not enough economy seats available';
  END IF;

  IF NEW.class = 'business' AND v_avail_biz < NEW.num_passengers THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Not enough business seats available';
  END IF;
END$$
DELIMITER ;

DELIMITER $$
DROP TRIGGER IF EXISTS after_booking_insert$$
CREATE TRIGGER after_booking_insert
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
  -- Reduce total available_seats
  UPDATE flights
  SET available_seats = available_seats - NEW.num_passengers
  WHERE flight_id = NEW.flight_id;

  -- Also reduce class-specific count:
  IF NEW.class = 'economy' THEN
    UPDATE flights SET economy_available = economy_available - NEW.num_passengers
    WHERE flight_id = NEW.flight_id;
  ELSE
    UPDATE flights SET business_available = business_available - NEW.num_passengers
    WHERE flight_id = NEW.flight_id;
  END IF;
END$$
DELIMITER ;

DELIMITER $$
DROP TRIGGER IF EXISTS after_booking_cancel$$
CREATE TRIGGER after_booking_cancel
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
  IF OLD.status != 'cancelled' AND NEW.status = 'cancelled' THEN
    UPDATE flights
    SET available_seats = available_seats + OLD.num_passengers
    WHERE flight_id = OLD.flight_id;

    IF OLD.class = 'economy' THEN
      UPDATE flights
      SET economy_available = economy_available + OLD.num_passengers
      WHERE flight_id = OLD.flight_id;
    ELSE
      UPDATE flights
      SET business_available = business_available + OLD.num_passengers
      WHERE flight_id = OLD.flight_id;
    END IF;
  END IF;
END$$
DELIMITER ;


-- Stored Procedures

DELIMITER $$
-- #15: Include delayed flights in search (they are still bookable)
-- #16: Support seat class and passenger count filtering
-- #17: Advanced search with inline dynamic pricing
DROP PROCEDURE IF EXISTS SearchFlights$$

CREATE PROCEDURE SearchFlights(
  IN src           CHAR(3),
  IN dst           CHAR(3),
  IN travel_date   DATE,
  IN p_class       VARCHAR(10),  -- 'economy'|'business'|NULL
  IN p_passengers  INT           -- min seats required
)
BEGIN
  SELECT 
    f.flight_id, f.flight_number, f.departure_time, f.arrival_time,
    f.available_seats, f.status,
    al.name AS airline_name, al.iata_code AS airline_code,
    a_src.city AS source_city,  a_src.iata_code AS source_iata,
    a_dst.city AS dest_city,    a_dst.iata_code AS dest_iata,
    ac.model AS aircraft_model,
    f.fare_economy, f.fare_business,
    -- Dynamic price calculation inline:
    ROUND(f.fare_economy * (
      SELECT price_multiplier FROM pricing_rules
      WHERE ROUND((1-f.available_seats/ac.total_seats)*100) 
            BETWEEN occupancy_min AND occupancy_max LIMIT 1
    ), 2) AS dynamic_fare_economy,
    TIMESTAMPDIFF(MINUTE, f.departure_time, f.arrival_time) AS duration_min
  FROM flights f
  JOIN airlines al  ON f.airline_id = al.airline_id
  JOIN airports a_src ON f.source_airport_id = a_src.airport_id
  JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
  JOIN aircraft ac  ON f.aircraft_id = ac.aircraft_id
  WHERE a_src.iata_code = src
    AND a_dst.iata_code = dst
    AND DATE(f.departure_time) = travel_date
    AND f.status IN ('scheduled', 'delayed')
    AND f.available_seats >= IFNULL(p_passengers, 1)
    AND (p_class IS NULL
         OR (p_class = 'business' AND f.fare_business > 0)
         OR p_class = 'economy')
  ORDER BY f.fare_economy ASC;
END$$
DELIMITER ;

DELIMITER $$
DROP PROCEDURE IF EXISTS MakeBooking$$
CREATE PROCEDURE MakeBooking(
  IN p_user_id    INT,
  IN p_flight_id  INT,
  IN p_class      VARCHAR(10),
  IN p_passengers INT,
  IN p_method     VARCHAR(50),
  OUT p_booking_id INT,
  OUT p_status     VARCHAR(100)
)
BEGIN
  DECLARE v_fare   DECIMAL(10,2);
  DECLARE v_total  DECIMAL(10,2);
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_status = 'ERROR: Transaction rolled back';
  END;

  START TRANSACTION;

  SELECT IF(p_class='business', fare_business, fare_economy)
  INTO v_fare
  FROM flights WHERE flight_id = p_flight_id FOR UPDATE;

  SET v_total = v_fare * p_passengers;

  INSERT INTO bookings 
    (user_id, flight_id, total_amount, class, num_passengers, status)
  VALUES (p_user_id, p_flight_id, v_total, p_class, p_passengers, 'confirmed');

  SET p_booking_id = LAST_INSERT_ID();

  INSERT INTO payments (booking_id, amount, method, transaction_id)
  VALUES (p_booking_id, v_total, p_method, 
          CONCAT('TXN', UNIX_TIMESTAMP(), p_booking_id));

  COMMIT;
  SET p_status = 'SUCCESS';
END$$
DELIMITER ;

DELIMITER $$
DROP FUNCTION IF EXISTS GetDynamicPrice$$
CREATE FUNCTION GetDynamicPrice(
  p_flight_id INT, p_class VARCHAR(10)
) RETURNS DECIMAL(10,2) DETERMINISTIC
BEGIN
  DECLARE base_fare     DECIMAL(10,2);
  DECLARE total_seats   INT;
  DECLARE avail_seats   INT;
  DECLARE occupancy_pct INT;
  DECLARE multiplier    DECIMAL(4,2);

  SELECT 
    IF(p_class='business', f.fare_business, f.fare_economy),
    ac.total_seats,
    f.available_seats
  INTO base_fare, total_seats, avail_seats
  FROM flights f
  JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
  WHERE f.flight_id = p_flight_id;

  SET occupancy_pct = ROUND((1 - avail_seats/total_seats) * 100);

  SELECT price_multiplier INTO multiplier
  FROM pricing_rules
  WHERE occupancy_pct BETWEEN occupancy_min AND occupancy_max
  LIMIT 1;

  RETURN ROUND(base_fare * IFNULL(multiplier, 1.00), 2);
END$$
DELIMITER ;

-- =============================================
-- VIEWS
-- =============================================
CREATE OR REPLACE VIEW booking_summary AS
SELECT
  b.booking_id, b.status, b.booking_date,
  u.name AS passenger, u.email,
  f.flight_number, al.name AS airline,
  CONCAT(a_s.city, ' → ', a_d.city) AS route,
  f.departure_time, b.class, b.total_amount,
  t.pnr, t.seat_number
FROM bookings b
JOIN users u    ON b.user_id = u.user_id
JOIN flights f  ON b.flight_id = f.flight_id
JOIN airlines al ON f.airline_id = al.airline_id
JOIN airports a_s ON f.source_airport_id = a_s.airport_id
JOIN airports a_d ON f.dest_airport_id = a_d.airport_id
LEFT JOIN tickets t ON t.booking_id = b.booking_id;


DELIMITER $$
-- This shows COMMIT/ROLLBACK properly — great for viva
DROP PROCEDURE IF EXISTS CancelBooking$$
CREATE PROCEDURE CancelBooking(
  IN  p_booking_id INT,
  IN  p_user_id    INT,
  OUT p_refund     DECIMAL(10,2),
  OUT p_status     VARCHAR(100)
)
BEGIN
  DECLARE v_total    DECIMAL(10,2);
  DECLARE v_dep      DATETIME;
  DECLARE v_uid      INT;
  DECLARE v_stat     VARCHAR(20);
  DECLARE v_hrs      DECIMAL(6,2);
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; SET p_status='ERROR'; END;

  START TRANSACTION;

  SELECT b.total_amount, b.user_id, b.status, f.departure_time
  INTO   v_total, v_uid, v_stat, v_dep
  FROM bookings b JOIN flights f ON b.flight_id=f.flight_id
  WHERE b.booking_id=p_booking_id FOR UPDATE;

  IF v_uid != p_user_id THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Forbidden';
  END IF;
  IF v_stat='cancelled' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Already cancelled';
  END IF;

  SET v_hrs = TIMESTAMPDIFF(MINUTE, NOW(), v_dep) / 60.0;
  SET p_refund = CASE
    WHEN v_hrs > 48 THEN v_total * 0.90
    WHEN v_hrs > 24 THEN v_total * 0.75
    WHEN v_hrs > 4  THEN v_total * 0.50
    ELSE 0
  END;

  UPDATE bookings SET status='cancelled' WHERE booking_id=p_booking_id;
  INSERT INTO payments(booking_id,amount,method,transaction_id)
  VALUES(p_booking_id, -p_refund, 'refund', CONCAT('REF_',UNIX_TIMESTAMP()));

  COMMIT;
  SET p_status='SUCCESS';
END$$
DELIMITER ;


-- First, create the audit table:
CREATE TABLE IF NOT EXISTS audit_log (
  log_id      INT AUTO_INCREMENT PRIMARY KEY,
  table_name  VARCHAR(50) NOT NULL,
  action      ENUM('INSERT','UPDATE','DELETE') NOT NULL,
  record_id   INT NOT NULL,
  changed_by  VARCHAR(100),
  old_value   TEXT,
  new_value   TEXT,
  changed_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

DELIMITER $$
-- Trigger: log every flight status change to audit_log
DROP TRIGGER IF EXISTS trg_flight_status_audit$$
CREATE TRIGGER trg_flight_status_audit
AFTER UPDATE ON flights
FOR EACH ROW
BEGIN
  IF OLD.status != NEW.status THEN
    INSERT INTO audit_log(table_name, action, record_id, old_value, new_value)
    VALUES('flights', 'UPDATE', NEW.flight_id,
           CONCAT('status=', OLD.status),
           CONCAT('status=', NEW.status));
  END IF;
END$$
DELIMITER ;

DELIMITER $$
-- Trigger: log every booking insertion
DROP TRIGGER IF EXISTS trg_booking_audit$$
CREATE TRIGGER trg_booking_audit
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
  INSERT INTO audit_log(table_name, action, record_id, new_value)
  VALUES('bookings', 'INSERT', NEW.booking_id,
         CONCAT('user=',NEW.user_id,' flight=',NEW.flight_id,
                ' amount=',NEW.total_amount,' class=',NEW.class));
END$$
DELIMITER ;


CREATE OR REPLACE VIEW flight_occupancy AS
SELECT
  f.flight_id, f.flight_number,
  CONCAT(a_s.iata_code, ' → ', a_d.iata_code) AS route,
  al.name AS airline,
  f.departure_time,
  ac.total_seats,
  (ac.total_seats - f.available_seats) AS booked_seats,
  f.available_seats,
  ROUND((ac.total_seats - f.available_seats) * 100.0 / ac.total_seats, 1) AS occupancy_pct,
  GetDynamicPrice(f.flight_id, 'economy') AS current_eco_price,
  f.status
FROM flights f
JOIN airlines al  ON f.airline_id = al.airline_id
JOIN airports a_s ON f.source_airport_id = a_s.airport_id
JOIN airports a_d ON f.dest_airport_id = a_d.airport_id
JOIN aircraft ac  ON f.aircraft_id = ac.aircraft_id;


CREATE OR REPLACE VIEW airline_revenue_summary AS
SELECT
  al.name          AS airline,
  al.iata_code,
  COUNT(b.booking_id)           AS total_bookings,
  SUM(b.num_passengers)         AS total_passengers,
  SUM(p.amount)                 AS gross_revenue,
  ROUND(AVG(b.total_amount),2) AS avg_ticket_value,
  COUNT(CASE WHEN b.status='cancelled' THEN 1 END) AS cancellations
FROM airlines al
LEFT JOIN flights f   ON f.airline_id = al.airline_id
LEFT JOIN bookings b  ON b.flight_id = f.flight_id
LEFT JOIN payments p  ON p.booking_id = b.booking_id AND p.amount > 0
GROUP BY al.airline_id;
