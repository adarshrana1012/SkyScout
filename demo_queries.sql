-- =============================================
-- EXPLAIN Queries
-- =============================================
-- Show composite index being used for search:
EXPLAIN SELECT * FROM flights
WHERE source_airport_id=1 AND dest_airport_id=2
  AND DATE(departure_time)='2026-04-27'
  AND status IN('scheduled','delayed')
  AND available_seats >= 1;
-- Key should show: idx_flight_search_composite
-- rows should be small (proves index works)

-- Show covering index on bookings:
EXPLAIN SELECT * FROM bookings
WHERE user_id=2 AND status='confirmed';
-- Key should show: idx_bookings_user or idx_bookings_status

-- =============================================
-- NORMALIZATION PROOF
-- =============================================
SELECT '=== NORMALIZATION PROOF ===' AS '';

-- 1NF: all atomic values (no repeating groups)
SELECT '1NF: Every column is atomic' AS norm,
       'passengers table separates name/age/gender/passport into individual columns' AS proof;

-- 2NF: no partial dependencies
SELECT '2NF: No partial dependencies' AS norm,
       'flight_crew PK=(flight_id,crew_id); no non-key column depends on only part of PK' AS proof;

-- 3NF: no transitive dependencies
SELECT '3NF: No transitive dependencies' AS norm,
       'airline_name not stored in flights; fetched via FK to airlines table' AS proof;

-- Show FK cascade chain:
SELECT 'FK Chain: users→bookings→tickets (CASCADE DELETE)' AS relationship;
SELECT 'FK Chain: flights→bookings (RESTRICT DELETE - financial integrity)' AS relationship;
