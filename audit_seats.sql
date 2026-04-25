-- Seat Deduction Audit Script
-- Run after any booking to confirm seats are not double-deducted
USE skyscout_db;

SELECT '--- SEAT AUDIT: Comparing available_seats vs calculated_seats ---' AS '';

SELECT 
    f.flight_id,
    f.flight_number,
    f.available_seats AS db_available_seats,
    ac.total_seats,
    (ac.total_seats - COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.num_passengers ELSE 0 END), 0)) AS calculated_seats,
    CASE 
        WHEN f.available_seats = (ac.total_seats - COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.num_passengers ELSE 0 END), 0))
        THEN '✓ OK'
        ELSE '✗ MISMATCH'
    END AS audit_result
FROM flights f
JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
LEFT JOIN bookings b ON b.flight_id = f.flight_id
GROUP BY f.flight_id, f.flight_number, f.available_seats, ac.total_seats
ORDER BY f.flight_id;
