USE skyscout_db;

SELECT '==================================================' AS '';
SELECT '          SKYSCOUT DATABASE (14 Tables)           ' AS '';
SELECT '==================================================' AS '';

SELECT '' AS '';
SELECT '--- 1. USERS TABLE ---' AS '';
SELECT user_id, name, email, role, phone, created_at FROM users;

SELECT '' AS '';
SELECT '--- 2. AIRLINES TABLE ---' AS '';
SELECT airline_id, name, iata_code, country FROM airlines;

SELECT '' AS '';
SELECT '--- 3. AIRPORTS TABLE ---' AS '';
SELECT airport_id, name, iata_code, city FROM airports;

SELECT '' AS '';
SELECT '--- 4. AIRCRAFT TABLE ---' AS '';
SELECT aircraft_id, model, total_seats, economy_seats, business_seats FROM aircraft;

SELECT '' AS '';
SELECT '--- 5. FLIGHTS TABLE (Top 15 by Departure) ---' AS '';
SELECT f.flight_id, f.flight_number, al.name AS airline, 
       src.iata_code AS 'from', dst.iata_code AS 'to', 
       f.departure_time, f.fare_economy, f.economy_available, f.business_available, f.status
FROM flights f
JOIN airlines al ON f.airline_id = al.airline_id
JOIN airports src ON f.source_airport_id = src.airport_id
JOIN airports dst ON f.dest_airport_id = dst.airport_id
ORDER BY f.departure_time ASC
LIMIT 15;

SELECT '' AS '';
SELECT '--- 6. BOOKINGS TABLE ---' AS '';
SELECT b.booking_id, u.name AS passenger, f.flight_number, b.booking_date, b.total_amount, b.class, b.status 
FROM bookings b
JOIN users u ON b.user_id = u.user_id
JOIN flights f ON b.flight_id = f.flight_id;

SELECT '' AS '';
SELECT '--- 7. TICKETS TABLE ---' AS '';
SELECT ticket_id, booking_id, passenger_name, pnr, issued_at FROM tickets;

SELECT '' AS '';
SELECT '--- 8. PAYMENTS TABLE ---' AS '';
SELECT payment_id, booking_id, amount, method, transaction_id, paid_at FROM payments;

SELECT '' AS '';
SELECT '--- 9. PASSENGERS TABLE (3NF: separate from users) ---' AS '';
SELECT * FROM passengers;

SELECT '' AS '';
SELECT '--- 10. PRICING RULES (Dynamic Pricing) ---' AS '';
SELECT rule_id, CONCAT(occupancy_min, '% - ', occupancy_max, '%') AS occupancy_range, 
       CONCAT(price_multiplier, 'x') AS multiplier FROM pricing_rules;

SELECT '' AS '';
SELECT '--- 11. CREW TABLE ---' AS '';
SELECT crew_id, name, role, license_no, 
       (SELECT al.name FROM airlines al WHERE al.airline_id = c.airline_id) AS airline
FROM crew c;

SELECT '' AS '';
SELECT '--- 12. FLIGHT CREW ASSIGNMENTS ---' AS '';
SELECT fc.flight_id, f.flight_number, c.name AS crew_member, c.role
FROM flight_crew fc
JOIN flights f ON fc.flight_id = f.flight_id
JOIN crew c ON fc.crew_id = c.crew_id
ORDER BY fc.flight_id, c.role;

SELECT '' AS '';
SELECT '--- 13. FLIGHT STATUS LOG ---' AS '';
SELECT * FROM flight_status_log;

SELECT '' AS '';
SELECT '--- 14. INDEXES ---' AS '';
SHOW INDEX FROM flights WHERE Key_name != 'PRIMARY';

SELECT '' AS '';
SELECT '--- 15. REVENUE ANALYTICS (ADMIN) ---' AS '';
SELECT 
  al.name AS airline,
  DATE_FORMAT(p.paid_at, '%Y-%m') AS month,
  COUNT(b.booking_id)          AS bookings,
  SUM(p.amount)                AS revenue,
  ROUND(AVG(b.total_amount), 2) AS avg_ticket
FROM payments p
JOIN bookings b  ON p.booking_id = b.booking_id
JOIN flights f   ON b.flight_id = f.flight_id
JOIN airlines al ON f.airline_id = al.airline_id
WHERE p.amount > 0  -- exclude refunds
GROUP BY al.name, DATE_FORMAT(p.paid_at, '%Y-%m')
ORDER BY month DESC, revenue DESC;

SELECT '' AS '';
SELECT '--- 16. MOST POPULAR ROUTES (ADMIN) ---' AS '';
SELECT 
  a_src.iata_code AS src,
  a_dst.iata_code AS dst,
  CONCAT(a_src.city, ' → ', a_dst.city) AS route,
  COUNT(b.booking_id)  AS bookings,
  SUM(b.num_passengers) AS passengers
FROM bookings b
JOIN flights f   ON b.flight_id = f.flight_id
JOIN airports a_src ON f.source_airport_id = a_src.airport_id
JOIN airports a_dst ON f.dest_airport_id = a_dst.airport_id
WHERE b.status != 'cancelled'
GROUP BY f.source_airport_id, f.dest_airport_id
ORDER BY bookings DESC
LIMIT 10;

SELECT '' AS '';
SELECT '--- 17. SEAT AVAILABILITY CHECK ---' AS '';
SELECT
  f.flight_id,
  f.available_seats,
  f.economy_available,
  f.business_available,
  ac.economy_seats - IFNULL(b_eco.cnt, 0) AS eco_real,
  ac.business_seats - IFNULL(b_biz.cnt, 0) AS biz_real
FROM flights f
JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
LEFT JOIN (
  SELECT flight_id, SUM(num_passengers) AS cnt
  FROM bookings
  WHERE status = 'confirmed' AND class = 'economy'
  GROUP BY flight_id
) b_eco ON b_eco.flight_id = f.flight_id
LEFT JOIN (
  SELECT flight_id, SUM(num_passengers) AS cnt
  FROM bookings
  WHERE status = 'confirmed' AND class = 'business'
  GROUP BY flight_id
) b_biz ON b_biz.flight_id = f.flight_id
WHERE f.flight_id = 1;

SELECT '' AS '';
SELECT '--- 18. BONUS VIEW: BOOKING SUMMARY ---' AS '';
SELECT * FROM booking_summary WHERE status = 'confirmed';

SELECT '' AS '';
SELECT '==================================================' AS '';
SELECT '         END OF DATABASE DUMP (18 Sections)       ' AS '';
SELECT '==================================================' AS '';
