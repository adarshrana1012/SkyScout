USE skyscout_db;
DROP PROCEDURE IF EXISTS SearchFlights;
DELIMITER $$
CREATE PROCEDURE SearchFlights(IN src CHAR(3), IN dst CHAR(3), IN travel_date DATE, IN seat_class VARCHAR(20), IN num_passengers INT)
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
      AND f.available_seats >= num_passengers
      AND (seat_class IS NULL OR 
          (seat_class = 'economy' AND f.economy_available >= num_passengers) OR 
          (seat_class = 'business' AND f.business_available >= num_passengers));
END$$
DELIMITER ;
