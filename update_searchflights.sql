USE skyscout_db;

DELIMITER $$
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
