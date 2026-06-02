# SkyScout ER Diagram

This document provides a detailed Entity-Relationship (ER) diagram for the SkyScout Flight Scheduling System.

## Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "makes"
    USERS {
        int user_id PK
        string name
        string email UK
        string password_hash
        enum role
        string phone
        datetime created_at
    }

    AIRLINES ||--o{ FLIGHTS : "operates"
    AIRLINES ||--o{ CREW : "employs"
    AIRLINES {
        int airline_id PK
        string name
        char iata_code
        string country
        string logo_url
    }

    AIRPORTS ||--o{ FLIGHTS : "is source of"
    AIRPORTS ||--o{ FLIGHTS : "is destination of"
    AIRPORTS {
        int airport_id PK
        string name
        char iata_code
        string city
        string country
    }

    AIRCRAFT ||--o{ FLIGHTS : "is used in"
    AIRCRAFT {
        int aircraft_id PK
        string model
        int total_seats
        int economy_seats
        int business_seats
    }

    FLIGHTS ||--o{ BOOKINGS : "contains"
    FLIGHTS ||--o{ FLIGHT_STATUS_LOG : "has"
    FLIGHTS ||--o{ SEATS : "has inventory"
    FLIGHTS ||--o{ FLIGHT_CREW : "assigned to"
    FLIGHTS {
        int flight_id PK
        string flight_number
        int airline_id FK
        int source_airport_id FK
        int dest_airport_id FK
        int aircraft_id FK
        datetime departure_time
        datetime arrival_time
        decimal fare_economy
        decimal fare_business
        int available_seats
        int economy_available
        int business_available
        enum status
    }

    BOOKINGS ||--o{ TICKETS : "generates"
    BOOKINGS ||--o{ PAYMENTS : "has"
    BOOKINGS ||--o{ PASSENGERS : "contains"
    BOOKINGS {
        int booking_id PK
        int user_id FK
        int flight_id FK
        datetime booking_date
        decimal total_amount
        enum class
        enum status
        int num_passengers
    }

    TICKETS ||--o| SEATS : "assigns"
    TICKETS {
        int ticket_id PK
        int booking_id FK
        string passenger_name
        string seat_number
        string pnr UK
        datetime issued_at
    }

    PAYMENTS {
        int payment_id PK
        int booking_id FK
        decimal amount
        string method
        string transaction_id
        datetime paid_at
    }

    FLIGHT_STATUS_LOG {
        int log_id PK
        int flight_id FK
        enum status
        text reason
        int delay_minutes
        datetime updated_at
    }

    PASSENGERS {
        int passenger_id PK
        int booking_id FK
        string name
        int age
        enum gender
        string passport_no
        string nationality
    }

    SEATS {
        int seat_id PK
        int flight_id FK
        string seat_number
        enum class
        enum status
        int ticket_id FK
    }

    CREW ||--o{ FLIGHT_CREW : "assigned to"
    CREW {
        int crew_id PK
        string name
        enum role
        string license_no
        int airline_id FK
    }

    FLIGHT_CREW {
        int flight_id PK, FK
        int crew_id PK, FK
    }

    PRICING_RULES {
        int rule_id PK
        int occupancy_min
        int occupancy_max
        decimal price_multiplier
    }

    AUDIT_LOG {
        int log_id PK
        string table_name
        enum action
        int record_id
        string changed_by
        text old_value
        text new_value
        datetime changed_at
    }
```

## Entity Descriptions

1.  **USERS**: Stores registered users and administrators.
2.  **AIRLINES**: Information about flight operators (e.g., IndiGo, Air India).
3.  **AIRPORTS**: Geographical locations for flight departures and arrivals.
4.  **AIRCRAFT**: Physical planes with seat capacity definitions.
5.  **FLIGHTS**: The core entity linking airlines, airports, aircraft, and schedules.
6.  **BOOKINGS**: Transactional records of user reservations.
7.  **TICKETS**: Individual tickets generated for each seat in a booking.
8.  **PAYMENTS**: Financial records linked to bookings, including refunds.
9.  **PASSENGERS**: Detailed info for each traveler (may differ from the booking user).
10. **SEATS**: Real-time inventory of seats per flight for selection.
11. **CREW**: Staff members (pilots, cabin crew) employed by airlines.
12. **FLIGHT_CREW**: Junction table for the many-to-many relationship between flights and crew.
13. **PRICING_RULES**: Configuration for dynamic price surge based on occupancy.
14. **AUDIT_LOG**: System-wide logging of critical changes for security and debugging.
15. **FLIGHT_STATUS_LOG**: Historical record of flight delays or cancellations.

## Normalization Analysis

- **1NF**: All columns contain atomic values. No repeating groups.
- **2NF**: All non-key attributes are fully functional dependent on the primary key. Many-to-many relationships are handled via junction tables (`flight_crew`).
- **3NF**: There are no transitive dependencies. For example, airline details are in `airlines`, not repeated in `flights`.
