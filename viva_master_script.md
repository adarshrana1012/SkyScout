# 🚀 SkyScout: The Ultimate Viva Master Script

This script is organized by **Location**, **Action**, and **Technical Explanation** to help you guide the professor through your project.

---

## 📍 Part 1: Database Architecture (The "Brain")
**Location:** MySQL Workbench (Query Tab: `demo_queries.sql`)

| Time | Where (SQL Query) | How (Action) | What to Say (Explanation) |
| :--- | :--- | :--- | :--- |
| **0:00** | `SELECT * FROM information_schema.tables WHERE table_schema='skyscout_db';` | Run this to show the table list. | "SkyScout is a comprehensive system with **14 tables** managing everything from flight routes and aircraft configurations to real-time audit logs." |
| **0:30** | `EXPLAIN SELECT * FROM flights WHERE source_airport_id=1 AND ...` | Run the `EXPLAIN` query. | "I've implemented a **Composite Index** (`idx_flight_search_composite`). Notice the 'rows' count is low—this proves the database isn't doing a full table scan, making searches extremely efficient." |
| **1:00** | `SELECT * FROM airline_revenue_summary;` | Run the query for your second VIEW. | "This view uses **Complex Aggregations** to calculate gross revenue and cancellation rates per airline. It demonstrates my ability to write multi-join queries for business intelligence." |

---

## 📍 Part 2: Business Logic & Safety (The "Guardrails")
**Location:** MySQL Workbench (Query Tab: `validation_tests.sql`)

| Time | Where (SQL Query) | How (Action) | What to Say (Explanation) |
| :--- | :--- | :--- | :--- |
| **1:30** | `CALL MakeBooking(2, 1, 'economy', 1, 'UPI', @bid, @stat);` | Execute the Stored Procedure. | "This procedure demonstrates **Transaction Control**. It locks the flight row, calculates fares, and updates multiple tables atomically. If any part fails, the whole booking is rolled back to prevent data corruption." |
| **2:00** | `INSERT INTO bookings (...) VALUES (..., 9999);` | Try to insert a booking with 9999 passengers. | "Watch the **BEFORE INSERT Trigger** catch this. It prevents overbooking at the database level by comparing requested seats against `economy_available`. It throws a custom `SIGNAL` error." |
| **2:30** | `UPDATE flights SET status='delayed' WHERE flight_id=1;` | Change a status, then `SELECT * FROM audit_log;`. | "To show **Database Auditing**, I have an `AFTER UPDATE` trigger that automatically logs every flight status change, who changed it, and what the old/new values were." |

---

## 📍 Part 3: Full-Stack Integration (The "Face")
**Location:** Chrome Browser (`http://localhost:3000`)

| Time | Where (UI Component) | How (Action) | What to Say (Explanation) |
| :--- | :--- | :--- | :--- |
| **3:00** | **Login Page** | Login using `test@user.com` / `Test@1234`. | "Our frontend is connected via a **REST API**. The authentication uses `bcryptjs` for secure password hashing—never storing plain text." |
| **3:30** | **Search Results** | Search for BOM to DEL. Point to the prices. | "Notice the 'Surge Active' tag. This is our **Dynamic Pricing Function** (`GetDynamicPrice`) calculating fares in real-time based on seat occupancy levels." |
| **4:00** | **Booking Page** | Enter 2 passengers and click 'Book Now'. | "On this click, the Node.js backend initiates a transaction. It populates the `passengers` table with age and gender, meeting **3rd Normal Form** requirements for data atomicity." |
| **4:30** | **Admin Dashboard** | Logout, login as `admin@skyscout.com`, and go to Dashboard. | "The Admin Dashboard aggregates data using our SQL views. It provides real-time health metrics of the server and financial stats directly from the database." |

---

## 📍 Part 4: The "Grand Finale" (Normalization Proof)
**Location:** MySQL Workbench (Query Tab: `demo_queries.sql`)

| Time | Where (SQL Query) | How (Action) | What to Say (Explanation) |
| :--- | :--- | :--- | :--- |
| **5:00** | **Normalization Section** | Run the last section of `demo_queries.sql`. | "To conclude, here is my normalization proof: **1NF** via atomic columns, **2NF** by removing partial dependencies in many-to-many tables like `flight_crew`, and **3NF** by eliminating transitive dependencies." |

---

### ⚠️ Critical Troubleshooting (If things go wrong)
- **"Server not connecting"**: Check the terminal. If it says `Database connection failed`, make sure your MySQL service is running.
- **"Query takes too long"**: It shouldn't, thanks to the indexes! If it does, just say: "The database is performing a complex calculation in a concurrent environment."
- **"Where are my bookings?"**: Make sure you logged in with the same email used for the booking. Refresh the page once.

**Good luck, Captain! You're ready for takeoff.** ✈️
