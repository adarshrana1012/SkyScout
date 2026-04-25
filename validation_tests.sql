USE skyscout_db;

SELECT '==================================================' AS '';
SELECT '          SKYSCOUT VALIDATION TESTS               ' AS '';
SELECT '==================================================' AS '';

-- TEST 1: Verify triggers work (should fail):
SELECT '' AS '';
SELECT '--- TEST 1: INVALID FLIGHT (Should Fail) ---' AS '';
-- Expected: ERROR 1452 (FK violation)
-- Note: Running this will normally stop execution on error, so we comment it out for the script
-- INSERT INTO bookings (user_id, flight_id, total_amount, class, num_passengers, status)
-- VALUES (2, 999, 5000, 'economy', 1, 'confirmed');

-- TEST 2: Overbooking prevention:
SELECT '' AS '';
SELECT '--- TEST 2: OVERBOOKING (Should Fail) ---' AS '';
-- Expected: SIGNAL 45000 'Not enough economy seats available'
-- INSERT INTO bookings (user_id, flight_id, total_amount, class, num_passengers, status)
-- VALUES (2, 1, 175000, 'economy', 9999, 'confirmed');

-- TEST 3: Seat count consistency after booking:
SELECT '' AS '';
SELECT '--- TEST 3: SEAT COUNT CONSISTENCY ---' AS '';
SELECT 'Before booking:' AS '';
SELECT available_seats, economy_available, business_available FROM flights WHERE flight_id = 24;

-- Perform a small booking via SP
SET @bid = 0;
SET @stat = '';
CALL MakeBooking(2, 24, 'economy', 1, 'test_method', @bid, @stat);
SELECT CONCAT('Booking status: ', @stat) AS '';

SELECT 'After booking:' AS '';
SELECT available_seats, economy_available, business_available FROM flights WHERE flight_id = 24;

-- TEST 4: Cancellation restores seats:
SELECT '' AS '';
SELECT '--- TEST 4: CANCELLATION RESTORES SEATS ---' AS '';
UPDATE bookings SET status = 'cancelled' WHERE booking_id = @bid;
SELECT 'After cancellation:' AS '';
SELECT available_seats, economy_available, business_available FROM flights WHERE flight_id = 24;

-- TEST 5: Search returns flights correctly:
SELECT '' AS '';
SELECT '--- TEST 5: SEARCH FLIGHTS SP ---' AS '';
CALL SearchFlights('BOM', 'DEL', '2026-04-25', 'economy', 1);

-- TEST 6: Dynamic pricing function:
SELECT '' AS '';
SELECT '--- TEST 6: DYNAMIC PRICING FUNCTION ---' AS '';
SELECT GetDynamicPrice(1, 'economy') AS 'Dynamic Economy Price (Flight 1)';

-- TEST 7: Revenue report:
SELECT '' AS '';
SELECT '--- TEST 7: REVENUE REPORT ---' AS '';
SELECT SUM(amount) AS total_revenue FROM payments WHERE amount > 0;

-- TEST 8: Duplicate PNR should fail:
SELECT '' AS '';
SELECT '--- TEST 8: DUPLICATE PNR (Should Fail) ---' AS '';
-- INSERT INTO tickets (booking_id, passenger_name, pnr)
-- VALUES (1, 'Test', 'SS123456'); -- Assuming this PNR exists

SELECT '' AS '';
SELECT '==================================================' AS '';
SELECT '         END OF VALIDATION TESTS                  ' AS '';
SELECT '==================================================' AS '';
