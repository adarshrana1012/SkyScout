# Database Schema

## Overview

SkyScout uses a relational database consisting of 14 interconnected tables designed to manage airline operations, reservations, passengers, payments, crew assignments, and reporting.

## Core Tables

### Users

Stores registered passengers and administrators.

### Airlines

Contains airline details such as airline name, code, and country.

### Airports

Stores airport information including city, country, and IATA codes.

### Aircraft

Maintains aircraft specifications and seating capacities.

### Flights

Stores flight schedules, routes, fares, seat availability, and operational status.

### Bookings

Represents reservations made by users.

### Tickets

Stores ticket details including seat assignments and PNR numbers.

### Payments

Records all payment and refund transactions.

### Passengers

Stores detailed passenger information for each booking.

### Seats

Maintains real-time seat inventory for flights.

### Crew

Stores pilot and cabin crew information.

### Flight_Crew

Manages many-to-many relationships between flights and crew members.

### Pricing_Rules

Supports occupancy-based dynamic pricing.

### Flight_Status_Log

Maintains historical records of flight delays and cancellations.

### Audit_Log

Tracks critical database activities for monitoring and debugging.

## Relationships

* One User can create many Bookings.
* One Flight can have many Bookings.
* One Booking can contain multiple Passengers.
* One Booking can generate multiple Tickets.
* One Airline can operate many Flights.
* One Aircraft can be assigned to many Flights.
* One Flight can have multiple Crew Members.

## Database Statistics

* 14 Tables
* 3 Stored Procedures
* 1 User Defined Function
* 3 Views
* 5 Triggers
* 10+ Indexes

## Normalization

The database follows Third Normal Form (3NF) to reduce redundancy and maintain data integrity.
