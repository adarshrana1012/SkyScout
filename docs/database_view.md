# Database Views

## Overview

SkyScout uses database views to simplify complex queries and provide meaningful business reports.

---

## 1. Booking Summary View

### View Name

booking_summary

### Purpose

Provides consolidated booking information by combining data from:

- Bookings
- Users
- Flights
- Airlines
- Airports
- Tickets

### Information Provided

- Passenger Name
- Flight Number
- Route
- Departure Time
- Travel Class
- Booking Status
- PNR Number

### Benefits

- Simplifies reporting
- Reduces query complexity
- Improves data accessibility

---

## 2. Flight Occupancy View

### View Name

flight_occupancy

### Purpose

Provides occupancy statistics for flights.

### Information Provided

- Flight Number
- Route
- Airline
- Total Seats
- Booked Seats
- Available Seats
- Occupancy Percentage
- Current Dynamic Price

### Benefits

- Real-time occupancy monitoring
- Revenue optimization
- Dynamic pricing analysis

---

## 3. Airline Revenue Summary View

### View Name

airline_revenue_summary

### Purpose

Provides airline performance and revenue analytics.

### Information Provided

- Airline Name
- Total Bookings
- Total Passengers
- Gross Revenue
- Average Ticket Value
- Cancellation Count

### Benefits

- Business intelligence
- Revenue tracking
- Performance evaluation