USE skyscout_db;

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
