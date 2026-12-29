# Remindly API Reference

Base URL: `http://localhost:8080/api/v1`

Protected endpoints require: `Authorization: Bearer <access_token>`

Errors follow RFC 7807 `ProblemDetail` (`status`, `title`, `detail`, and `errors` map for validation failures).

## Auth (`/auth`)

- `POST /auth/register` — Create user (`email`, `password` min 8, `fullName`, optional `timezone`). Returns `201` with `{ accessToken, refreshToken, tokenType }`.
- `POST /auth/login` — Authenticate (`email`, `password`). Returns `200` with token pair.
- `POST /auth/refresh` — Rotate `{ refreshToken }`. Returns `200` with new token pair.
- `POST /auth/logout` — Revoke `{ refreshToken }`.

## Users (`/users`)

- `GET /users/me` — Current user profile.
- `PUT /users/me` — Update `{ fullName, timezone }`.

## Resources (`/resources`)

- `POST /resources` — Create resource (`title` required; optional `description`, `url`, `type`, `status`, `priority`, `categoryId`, `notes`, `deadline`).
- `GET /resources` — Paginated list. Query params: `q`, `status`, `priority`, `type`, `favorite`, `archived`, `deleted`, `page`, `size`, `sort`.
- `GET /resources/{id}` — Get one resource.
- `PUT /resources/{id}` — Full update.
- `PATCH /resources/{id}/status` — Update `{ status }`.
- `PATCH /resources/{id}/priority` — Update `{ priority }`.
- `PATCH /resources/{id}/favorite` — Toggle favorite flag.
- `PATCH /resources/{id}/archive` — Archive resource.
- `POST /resources/{id}/restore` — Restore archived or soft-deleted resource.
- `DELETE /resources/{id}` — Soft-delete resource (`204`).

## Categories (`/categories`)

- `POST /categories` — Create category (`name`, optional `color`, `sortOrder`).
- `GET /categories` — List user's categories ordered by `sortOrder, name`.
- `PUT /categories/{id}` — Update category.
- `DELETE /categories/{id}` — Delete category (`204`).

## Tags (`/tags`)

- `POST /tags` — Create tag (`name`, lowercased automatically).
- `GET /tags` — List user's tags alphabetically.
- `PUT /tags/{id}` — Rename tag.
- `DELETE /tags/{id}` — Delete tag (`204`).

## Reminders (`/reminders`)

- `POST /reminders` — Create reminder (`title`, `remindAt`, optional `resourceId`, `description`).
- `GET /reminders` — List all reminders ordered by `remindAt`.
- `GET /reminders/upcoming` — Pending reminders in the future.
- `GET /reminders/overdue` — Pending reminders in the past.
- `GET /reminders/{id}` — Get reminder details.
- `PUT /reminders/{id}` — Update reminder.
- `PATCH /reminders/{id}/complete` — Mark reminder completed.
- `PATCH /reminders/{id}/snooze` — Snooze reminder (`{ until }`).
- `PATCH /reminders/{id}/cancel` — Cancel reminder.
- `DELETE /reminders/{id}` — Delete reminder (`204`).

## Notifications (`/notifications`)

- `GET /notifications` — Paginated notification list.
- `GET /notifications/unread-count` — `{ count }`.
- `PATCH /notifications/{id}/read` — Mark one notification read.
- `PATCH /notifications/read-all` — Mark all notifications read.
- `DELETE /notifications/{id}` — Delete notification (`204`).

## Dashboard & Search

- `GET /dashboard/overview` — Summary counts and top 5 upcoming reminders.
- `GET /search?q=...` — Paginated search over active resources.

## Enums

- `type`: `LINK`, `ARTICLE`, `VIDEO`, `COURSE`, `INTERNSHIP`, `SCHOLARSHIP`, `JOB`, `EVENT`, `DOCUMENT`
- `status`: `SAVED`, `IN_PROGRESS`, `APPLIED`, `COMPLETED`, `EXPIRED`
- `priority`: `LOW`, `MEDIUM`, `HIGH`, `URGENT`
- `reminderStatus`: `PENDING`, `SENT`, `SNOOZED`, `COMPLETED`, `CANCELLED`
