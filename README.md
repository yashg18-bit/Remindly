# Remindly

Personal resource and deadline reminder tracker — Spring Boot REST API backend plus an Expo (React Native) mobile app.

## Stack

- **Backend:** Java 21, Spring Boot 4, Spring Security (JWT + BCrypt), Spring Data JPA, Flyway, PostgreSQL 16
- **Local infra:** Docker Compose (PostgreSQL + Mailpit)
- **Mobile:** Expo / React Native / TypeScript (`mobile/`)
- **Web:** React + Vite + TypeScript (`web/`)

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Local Development Guide](docs/DEVELOPMENT.md)

## Repository Layout

```text
.
├── compose.yaml              # Local Postgres 16 + Mailpit
├── pom.xml                   # Maven config
├── src/main/java/com/remindly/
│   ├── auth/                 # JWT, refresh-token rotation, register/login/logout
│   ├── common/               # ProblemDetail error handler, PageResponse
│   ├── config/               # Security, CORS, JPA auditing, JwtProperties
│   ├── domain/               # BaseEntity and shared enums
│   ├── resource/             # Resource CRUD, filtering, soft delete
│   └── user/                 # User entity and profile endpoints
├── src/main/resources/
│   ├── application.yml
│   └── db/migration/V1__init.sql
├── src/test/                 # Unit tests
└── mobile/                   # Expo mobile client
```

## Local Setup

### Backend

```bash
docker compose up -d
cp .env.example .env
./mvnw spring-boot:run
```

- API base URL: `http://localhost:8080/api/v1`
- Health check: `http://localhost:8080/actuator/health`
- Mailpit UI: `http://localhost:8025`

### Web App (React + Vite)

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Runs at `http://localhost:5173`.

### Mobile App (Expo)

```bash
cd mobile
cp .env.example .env
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to your machine's LAN IP when testing on a physical device.

## Tests

```bash
./mvnw test -Dtest='!*ApplicationTests'
```

## Docker Build

```bash
docker build -t remindly-api .
```

See [docs/API.md](docs/API.md) for the full endpoint reference (Auth, Users, Resources, Categories, Tags, Reminders, Notifications, Dashboard, Search).

## Implemented Endpoints

Protected routes require `Authorization: Bearer <access_token>`.

### Auth (`/api/v1/auth`)

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/register` | Register a user and issue tokens |
| `POST` | `/login` | Authenticate and issue tokens |
| `POST` | `/refresh` | Rotate refresh token and issue new pair |
| `POST` | `/logout` | Revoke refresh token |

### Users (`/api/v1/users`)

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/me` | Get current user profile |
| `PUT` | `/me` | Update full name and timezone |

### Resources (`/api/v1/resources`)

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/` | Create a resource |
| `GET` | `/` | List resources (`q`, `status`, `priority`, `type`, `favorite`, `archived`, `deleted`, pagination) |
| `GET` | `/{id}` | Get resource by id |
| `PUT` | `/{id}` | Update resource |
| `PATCH` | `/{id}/status` | Update status |
| `PATCH` | `/{id}/priority` | Update priority |
| `PATCH` | `/{id}/favorite` | Toggle favorite |
| `PATCH` | `/{id}/archive` | Archive resource |
| `POST` | `/{id}/restore` | Restore archived or soft-deleted resource |
| `DELETE` | `/{id}` | Soft-delete resource |
