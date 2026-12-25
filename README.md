# Remindly API

Backend REST API for Remindly — a personal resource and deadline reminder tracker.

## Stack

- Java 21, Spring Boot
- PostgreSQL + Flyway
- Docker Compose (Postgres + Mailpit)

## Local Setup

```bash
docker compose up -d
./mvnw spring-boot:run
```

Mailpit UI runs on `http://localhost:8025` for local email testing.

## Mobile App (Expo)

```bash
cd mobile
cp .env.example .env
npm install
npm start
```

