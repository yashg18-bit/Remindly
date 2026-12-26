# Remindly Architecture

Remindly is a monorepo containing a Spring Boot REST API backend, a React/Vite web app, and an Expo (React Native) mobile app.

## High-Level Flow

```mermaid
flowchart LR
    Web["Web App (React + Vite)"] -->|Bearer JWT| API["Spring Boot API (/api/v1)"]
    Mobile["Mobile App (Expo)"] -->|Bearer JWT| API
    API --> DB[(PostgreSQL 16)]
    API --> Mail["Mailpit / SMTP"]
```

## Backend Packages

- `com.remindly.auth` — JWT signing/validation (`JwtService`), `JwtAuthFilter`, SHA-256 hashed refresh tokens with rotation, register/login/refresh/logout.
- `com.remindly.user` — `User` entity and `/api/v1/users/me` profile endpoints.
- `com.remindly.resource` — `Resource` entity, JPA `Specification` filtering, pagination, soft delete (`deletedAt`), archive, favorite.
- `com.remindly.category` — Per-user ordered categories with optional hex color.
- `com.remindly.tag` — Per-user lowercase normalized tags.
- `com.remindly.common` — RFC 7807 `ProblemDetail` exception handler, `PageResponse<T>`, custom exceptions.
- `com.remindly.config` — Stateless `SecurityConfig`, CORS (`localhost:3000`, `localhost:5173`), JPA auditing, `JwtProperties`.
- `com.remindly.domain` — `BaseEntity` and shared enums (`ResourceType`, `ResourceStatus`, `Priority`, `ReminderStatus`).

## Design Principles

- **Strict user ownership:** Every read/update/delete queries by both `id` and authenticated `userId`.
- **DTOs everywhere:** JPA entities are never exposed directly in HTTP responses.
- **Soft deletion by default:** Resources set `deletedAt` instead of being physically removed.
- **UTC storage:** All timestamps are stored as `TIMESTAMPTZ` in UTC and rendered in the client's timezone.
- **Stateless auth:** Short-lived JWT access tokens + rotating, hashed refresh tokens.
