# Local Development Guide

## Prerequisites

- Java 21
- Docker & Docker Compose
- Node.js 20+ (for `web/` and `mobile/`)

## 1. Start Local Services

```bash
docker compose up -d
```

- PostgreSQL: `localhost:5432` (`remindly` / `remindly_dev_password`)
- Mailpit SMTP: `localhost:1025`
- Mailpit Web UI: `http://localhost:8025`

## 2. Run the Backend

```bash
cp .env.example .env
./mvnw spring-boot:run
```

Flyway runs `src/main/resources/db/migration/V1__init.sql` automatically on startup.

## 3. Run the Web App

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Opens at `http://localhost:5173` (already allowed in `CorsConfig`).

## 4. Run the Mobile App

```bash
cd mobile
cp .env.example .env
npm install
npm start
```

For physical devices, set `EXPO_PUBLIC_API_URL` in `mobile/.env` to `http://<your-lan-ip>:8080/api/v1`.

## 5. Run Tests

```bash
./mvnw test -Dtest=GlobalExceptionHandlerTest,JwtServiceTest,AuthServiceTest,UserServiceTest,ResourceServiceTest,CategoryServiceTest,TagServiceTest
```
