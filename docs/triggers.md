# Database Triggers

## Overview

SkyScout uses database triggers to automate critical business operations and maintain data consistency without requiring manual intervention from the application layer.

These triggers ensure that booking rules are enforced, seat inventory remains accurate, and reservation data stays synchronized throughout the system.

---

# 1. Before Booking Insert Trigger

## Trigger Name

`before_booking_insert`

## Trigger Type

BEFORE INSERT

## Table

`bookings`

## Purpose

This trigger validates booking requests before a reservation is created.

## Validations Performed

### Flight Status Validation

Prevents users from booking flights that have been cancelled.

### Departure Time Validation

Prevents users from booking flights that have already departed.

### Economy Seat Availability Validation

Checks whether sufficient economy-class seats are available.

### Business Seat Availability Validation

Checks whether sufficient business-class seats are available.

## Benefits

* Prevents invalid bookings.
* Improves data integrity.
* Reduces application-level validation requirements.

---

# 2. After Booking Insert Trigger

## Trigger Name

`after_booking_insert`

## Trigger Type

AFTER INSERT

## Table

`bookings`

## Purpose

Automatically updates flight seat inventory after a successful booking.

## Operations Performed

### Total Seat Update

Reduces the total available seats for the selected flight.

### Class-Specific Seat Update

Updates seat availability separately for:

* Economy Class
* Business Class

## Benefits

* Maintains accurate seat inventory.
* Eliminates manual seat calculations.
* Ensures real-time availability tracking.

---

# 3. After Booking Cancel Trigger

## Trigger Name

`after_booking_cancel`

## Trigger Type

AFTER UPDATE

## Table

`bookings`

## Purpose

Automatically restores seat inventory when a booking is cancelled.

## Operations Performed

### Total Seat Restoration

Returns cancelled seats to the flight inventory.

### Class-Specific Restoration

Updates available seats for:

* Economy Class
* Business Class

## Benefits

* Maintains accurate availability counts.
* Prevents seat inventory mismatches.
* Supports automated cancellation handling.

---

# Trigger Workflow

Booking Request
↓
Before Booking Validation
↓
Booking Created
↓
Seat Inventory Updated
↓
Booking Cancelled (Optional)
↓
Seats Restored Automatically

---

# Business Impact

The trigger system provides:

* Automated seat management
* Booking validation
* Data consistency
* Inventory synchronization
* Reduced application complexity

By enforcing critical business rules directly within the database, SkyScout ensures reliable and accurate reservation management.
