USE skyscout_db;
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
