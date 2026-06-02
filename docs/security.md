# Security Features

## Session Management

SkyScout uses Express Session for secure user authentication and session management.

Features include:

* HTTP-only cookies
* Session expiration
* Secure cookie support in production

## Password Protection

Passwords are stored using bcrypt hashing.

This prevents passwords from being stored in plain text.

## Rate Limiting

Authentication endpoints are protected using Express Rate Limit.

Configuration:

* Maximum Requests: 10
* Time Window: 15 Minutes

This helps prevent brute-force login attacks.

## CORS Protection

Only approved origins can access backend APIs.

Allowed origins are configured using:

```env
ALLOWED_ORIGINS
```

## Environment Variables

Sensitive information is stored in environment variables rather than source code.

Examples:

* Database credentials
* Session secrets
* Application configuration

## Database Security

The database enforces:

* Foreign Key Constraints
* Trigger-based Validation
* Transaction Management
* Audit Logging
