# System Architecture

## Overview

SkyScout follows a three-tier architecture consisting of the Presentation Layer, Application Layer, and Database Layer. This separation improves maintainability, scalability, and security.

## Architecture Flow

User
↓
Frontend (HTML, CSS, JavaScript)
↓
Express.js Server
↓
Routes & Middleware
↓
MySQL Database

## Presentation Layer

The frontend provides a user-friendly interface for:

* Flight search
* Booking creation
* Passenger information management
* Reservation tracking

## Application Layer

The Node.js and Express.js backend handles:

* Request processing
* Business logic
* Booking validation
* Database communication
* Error handling

## Database Layer

The MySQL database stores and manages:

* Users
* Airlines
* Airports
* Aircraft
* Flights
* Bookings
* Tickets
* Payments
* Crew Assignments

## Security Features

* Input validation
* Foreign key constraints
* Transaction management
* Audit logging
* Role-based user management

## Scalability Features

* Database indexing
* Dynamic pricing engine
* Modular route structure
* Normalized database schema
