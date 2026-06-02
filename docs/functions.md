# Database Functions

## Overview

SkyScout uses custom database functions to encapsulate reusable business logic.

---

## Function: GetDynamicPrice()

### Purpose

Calculates ticket prices dynamically based on flight occupancy.

### Parameters

| Parameter | Description |
|------------|------------|
| p_flight_id | Flight identifier |
| p_class | Economy or Business |

### Logic

1. Retrieves base fare.
2. Calculates occupancy percentage.
3. Determines applicable pricing rule.
4. Applies pricing multiplier.
5. Returns adjusted fare.

### Formula

Dynamic Price = Base Fare × Price Multiplier

### Benefits

- Automated pricing adjustments
- Revenue optimization
- Centralized pricing logic

### Example Use Case

When seat occupancy increases, the system automatically increases ticket prices according to predefined pricing rules.