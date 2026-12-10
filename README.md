# Loanly

Loanly is a local full-stack loan application demo: Spring Boot 3.3 / Java 21 API, React 18 / TypeScript / Vite client, and a file-backed H2 database migrated by Flyway. No Docker or external database is needed.

## Prerequisites

- Java 21 (`java -version`), Node.js 20+ and npm.
- Maven is **not** required: the backend includes `mvnw` / `mvnw.cmd` and its wrapper configuration.

## Start the API

Set a unique 32-byte-or-longer secret in your shell; do **not** use the placeholder from `backend/.env.example` outside throwaway development. Do not commit your secret.

```bash
cd backend
export JWT_SECRET='your-unique-random-secret-at-least-32-bytes-long'
./mvnw spring-boot:run
```

For Windows, set `JWT_SECRET` in your environment and run `mvnw.cmd spring-boot:run`. The API listens on `http://localhost:8080`. Its H2 database lives in `backend/data/loanly.mv.db` and survives restarts; the directory is ignored by git. Flyway runs automatically on startup. **Demo users and example applications are seeded by Flyway on a new database: do not point this demo application at a production database.** To start a fresh demo, use a new directory/database path through `SPRING_DATASOURCE_URL` (e.g. `jdbc:h2:file:./data/other-demo;DB_CLOSE_ON_EXIT=FALSE`); do not delete a database containing data you need. Hibernate validates the schema but does not create it.

## Start the client

In a second shell:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `http://localhost:8080` in development. The JWT is held in memory and restored from **sessionStorage** when the tab reloads; sign out to remove it. It expires after 12 hours and has no refresh token. Only applicants can self-register. The frontend has no signing secret.

## Local demo users

All four demo accounts share the **local-only** password `Demo123!`. Never use these credentials or the seeded Flyway migration on a public deployment.

| Role | Email |
| --- | --- |
| ADMIN | `admin@loanly.local` |
| OFFICER | `officer@loanly.local` |
| APPLICANT | `alex@loanly.local` |
| APPLICANT | `sam@loanly.local` |

The demo includes Personal, Home and Vehicle products and five applications across the five statuses. Admins manage products (removing a referenced product deactivates it) and user names, roles and passwords (users are not deleted, preserving loan history); officers review submissions; applicants see only their own loans. Auto-rejection on submission occurs when EMI is over half of monthly income. A draft can be edited until submitted.

## API

JSON endpoints live under `/api`: public auth `POST /auth/register`, `POST /auth/login`, `GET /products` and `POST /loans/emi-preview`; admin `POST/PUT/DELETE /products` and `GET/POST /users`, `PUT /users/{id}`; applicant `POST /applications`, `PUT /applications/{id}`, `POST /applications/{id}/submit`, `GET /applications/me`; officer `GET /applications?status=`, `POST /applications/{id}/review`, `/approve`, `/reject`; authorized detail and schedule `GET /applications/{id}`, `/applications/{id}/schedule`. Protected requests send `Authorization: Bearer <token>`. The preview payload is `{ "productId": 1, "amount": 10000, "tenureMonths": 12 }`. Invalid requests return RFC 7807 `application/problem+json` (400, 401, 403, 404, 409). Money uses decimal arithmetic and EMI and schedule amounts are rounded to cents; the rate is captured per application so product edits do not alter existing loan schedules, and the last installment reconciles the remaining balance.

## Checks

```bash
cd backend && ./mvnw test && ./mvnw package
cd ../frontend && npm ci && npm run typecheck && npm test && npm run build
```

Backend tests use a separate disposable in-memory H2 database, **not** the file-backed local database. No actual repayments or disbursements are performed. H2 and the demo seed are for local development, not a production banking system.
