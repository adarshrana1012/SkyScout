# API Reference

## Overview

SkyScout provides REST-style API endpoints for authentication, flight management, reservations, and administrative operations.

## Authentication Routes

Base URL:

```text
/api/auth
```

Functions:

* User Registration
* User Login
* User Logout
* Session Validation

---

## Flight Routes

Base URL:

```text
/api/flights
```

Functions:

* Search Flights
* Retrieve Flight Information
* View Availability
* View Flight Status

---

## Booking Routes

Base URL:

```text
/api/bookings
```

Functions:

* Create Booking
* Cancel Booking
* View Booking Details
* Generate Tickets

---

## Admin Routes

Base URL:

```text
/api/admin
```

Functions:

* Flight Management
* User Management
* Booking Monitoring
* Revenue Reporting

---

## Airport Endpoint

```http
GET /api/airports
```

Returns:

* Airport ID
* Airport Name
* City
* Country
* IATA Code

The endpoint uses server-side caching for improved performance.

---

## Response Format

Successful Response

```json
{
  "success": true,
  "message": "Operation completed successfully"
}
```

Error Response

```json
{
  "success": false,
  "message": "Error description"
}
```
