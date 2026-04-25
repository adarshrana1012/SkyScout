USE skyscout_db;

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
