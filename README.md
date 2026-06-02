# ✈️ SkyScout – Flight Reservation and Management System

## Overview

SkyScout is a comprehensive Flight Reservation and Management System developed using **Node.js**, **Express.js**, and **MySQL**. The project simulates a real-world airline reservation platform that enables users to search flights, book tickets, manage reservations, process payments, and track bookings through unique Passenger Name Records (PNRs).

The system was designed to demonstrate advanced **Database Management System (DBMS)** concepts through a practical airline booking application. It integrates relational database design, stored procedures, triggers, views, indexing, transactions, and audit logging while providing a user-friendly web interface for flight management operations.

SkyScout serves as both a functional flight booking platform and a showcase of enterprise-level database architecture and optimization techniques.

---

# Key Features

## Flight Search and Discovery

* Search flights by source airport, destination airport, and travel date.
* View flight schedules, airlines, fares, and seat availability.
* Filter flights based on travel class and passenger count.

## Ticket Booking System

* Reserve seats on available flights.
* Automatic validation of seat availability.
* Prevention of bookings on cancelled or departed flights.

## PNR Generation

* Unique Passenger Name Record (PNR) generated for every ticket.
* Easy booking identification and tracking.

## Passenger Management

* Support for multiple passengers under a single booking.
* Storage of passenger details including nationality and passport information.

## Payment Processing

* Integrated payment tracking.
* Automatic transaction record generation.
* Refund handling during booking cancellation.

## Flight Management

* Manage flight schedules, routes, aircraft assignments, and airline information.
* Track flight status including scheduled, delayed, and cancelled flights.

## Crew Management

* Manage airline crew information.
* Assign crew members to flights through many-to-many relationships.

## Dynamic Pricing System

* Ticket prices adjust automatically based on seat occupancy.
* Configurable pricing rules allow fare optimization.

## Seat Inventory Management

* Real-time tracking of seat availability.
* Separate economy and business class inventory management.

## Audit Logging

* Records critical database operations.
* Tracks booking creation and flight status changes.
* Improves traceability and system monitoring.

---

# Technology Stack

## Backend

* Node.js
* Express.js

## Database

* MySQL

## Frontend

* HTML5
* CSS3
* JavaScript

## Development Tools

* Visual Studio Code
* Git
* GitHub

---

# System Architecture

```text
User
 │
 ▼
Frontend (HTML, CSS, JavaScript)
 │
 ▼
Express.js Server
 │
 ▼
Routes and Middleware
 │
 ▼
MySQL Database
```

### Presentation Layer

Provides user interfaces for flight searching, booking, and reservation management.

### Application Layer

Handles business logic, request processing, validation, and communication with the database.

### Database Layer

Stores and manages all airline, flight, booking, passenger, payment, and operational data.

---

# Database Overview

The SkyScout database is designed using relational database principles and consists of multiple interconnected entities that model real-world airline operations.

## Core Entities

### User Management

* Users
* Roles (User/Admin)

### Flight Operations

* Airlines
* Airports
* Aircraft
* Flights
* Flight Status Logs

### Reservation Management

* Bookings
* Tickets
* Passengers
* Payments
* Seats

### Crew Operations

* Crew
* Flight Crew Assignments

### Analytics and Pricing

* Pricing Rules
* Audit Logs

---

# Database Statistics

| Component         | Count |
| ----------------- | ----- |
| Tables            | 14    |
| Stored Procedures | 3     |
| Functions         | 1     |
| Views             | 3     |
| Triggers          | 5     |
| Indexes           | 10+   |
| Junction Tables   | 1     |
| Audit Tables      | 1     |

---

# Database Concepts Implemented

## Relational Database Design

The project utilizes a fully normalized relational database structure to maintain consistency and reduce redundancy.

## Primary and Foreign Keys

Relationships between entities are enforced using primary and foreign key constraints.

## Normalization

The schema follows normalization principles to ensure efficient data storage and eliminate duplicate information.

## Indexing

Strategically placed indexes improve flight search performance and query execution speed.

## Stored Procedures

### SearchFlights

Searches flights based on route, date, travel class, and passenger count.

### MakeBooking

Creates bookings and processes payment transactions using transactional control.

### CancelBooking

Handles booking cancellations and calculates refunds based on cancellation policies.

## User Defined Function

### GetDynamicPrice

Calculates ticket prices dynamically according to flight occupancy and pricing rules.

## Database Triggers

The system uses triggers to:

* Validate booking requests.
* Prevent invalid reservations.
* Update seat inventory automatically.
* Restore seats after cancellations.
* Generate audit records.

## Database Views

### Booking Summary

Provides consolidated booking information.

### Flight Occupancy

Displays seat occupancy statistics and current pricing.

### Airline Revenue Summary

Generates airline revenue and booking analytics.

## Transaction Management

Critical operations use:

* START TRANSACTION
* COMMIT
* ROLLBACK

This ensures data consistency and reliability during booking and payment operations.

## Audit Logging

The system records:

* Flight status changes
* Booking insertions
* Critical operational events

for monitoring, debugging, and security purposes.

---

# Entity Relationship Model

The database contains the following major entities:

* Users
* Airlines
* Airports
* Aircraft
* Flights
* Bookings
* Tickets
* Payments
* Passengers
* Seats
* Crew
* Flight Crew
* Pricing Rules
* Audit Logs

The complete ER Diagram is available in the project documentation.

---

# Project Structure

```text
SkyScout/
│
├── database/
├── middleware/
├── models/
├── routes/
├── public/
├── docs/
├── server.js
├── package.json
├── README.md
└── SQL Scripts
```

## Folder Description

### database/

Contains database configuration files and SQL scripts.

### middleware/

Stores request validation and authentication logic.

### models/

Contains data models and database interaction layers.

### routes/

Defines API endpoints and request handlers.

### public/

Contains frontend assets including HTML, CSS, JavaScript, and images.

### docs/

Stores project documentation, architecture diagrams, and database documentation.

---

# Installation

## Prerequisites

Before running the project, ensure the following software is installed:

* Node.js
* MySQL Server
* Git

## Clone Repository

```bash
git clone <repository-url>
cd SkyScout
```

## Install Dependencies

```bash
npm install
```

## Configure Environment Variables

Create a `.env` file and configure database credentials.

## Setup Database

Execute the provided SQL scripts to:

* Create database schema
* Create tables
* Create views
* Create procedures
* Create triggers
* Insert sample data

## Start Application

```bash
node server.js
```

The application will start and become accessible through your local browser.

---

# Learning Outcomes

This project demonstrates practical implementation of:

* Database Design
* Entity Relationship Modeling
* SQL Programming
* Stored Procedures
* Triggers
* Views
* Transactions
* Dynamic Pricing Algorithms
* Audit Logging Systems
* Backend Development
* RESTful APIs
* Full Stack Web Development

---

# Future Enhancements

* Online Payment Gateway Integration
* Real-Time Flight Tracking
* Email Notifications
* SMS Alerts
* User Authentication with JWT
* Role-Based Access Control
* Advanced Reporting Dashboard
* Mobile Application Support
* AI-Based Flight Recommendations

---

# Contributors

**Adarsh Rana**

Computer Engineering Student | Full-Stack Developer | Graphic Designer

---

# License

This project is licensed under the MIT License.

Refer to the LICENSE file for additional information.
