# EventShift — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built for the Incubyte TDD Kata. Customers can register, browse upcoming events, search and filter, and book or cancel tickets. Administrators can create, update, and delete events and add seat inventory.

> Backend logic was implemented with **Test-Driven Development** (Red → Green → Refactor). See the git history and the [test report](#test-report) below.

**Repository:** [github.com/SurajSakhare100/event-ticket-booking](https://github.com/SurajSakhare100/event-ticket-booking)

**Live demo:** [https://events-incubyte.vercel.app](https://events-incubyte.vercel.app)

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js, TypeScript, Express |
| Database | PostgreSQL via Prisma (`@prisma/adapter-pg`) |
| Auth | JWT (Bearer tokens), bcrypt password hashing |
| Validation | Zod |
| Testing | Jest, ts-jest, Supertest |
| Frontend | React, Vite, TypeScript, Tailwind CSS, React Router |
| Infra | Docker Compose (Postgres), Docker (API), Vercel (SPA) |

---

## Features

### Backend

- User **registration** and **login** with hashed passwords and JWT tokens.
- Role-based access (`USER` / `ADMIN`). Protected event and booking routes require a Bearer token.
- Event CRUD with unique **event codes**. Create, update, and delete are **admin-only**.
- Search by name, venue, category, date range, and price range.
- Seat-aware booking:
  - Ticket count must be a whole number ≥ 1 and ≤ seats available.
  - Seats decrease on a successful booking and are restored on cancellation.
  - Total price is stored as ticket price at booking time × tickets.
  - Past events cannot be booked.
  - Only the booking owner can cancel, only before the event starts, and never twice.

### Frontend

- Registration and login, including demo account shortcuts.
- Dashboard with availability chart, week calendar, and upcoming event cards.
- Search and filters (name, venue, category, date range, price range).
- Book button disabled when an event is sold out or has already started.
- My Bookings with All / Confirmed / Cancelled filters and cancel actions.
- Admin console to add, edit, and delete events and to add seats.
- Responsive light-mode UI (EventShift / CoreShift-inspired).

---

## Screenshots

### Upcoming events dashboard

Seat availability chart, week calendar, and live inventory for the logged-in customer.

![Upcoming events dashboard](docs/screenshots/dashboard.png)

### Search, filters, and booking cards

Filter by name, venue, category, date, and price. Sold-out events show a disabled **Sold Out** action.

![Upcoming events with search and book actions](docs/screenshots/upcoming-events.png)

### My Bookings

Confirmed and cancelled bookings, spend summary, and cancel for bookings that are still eligible.

![My Bookings page](docs/screenshots/my-bookings.png)

### Admin console

Create events, edit details, add seats, and delete events.

![Admin event management](docs/screenshots/admin-console.png)

---

## Project structure

```
event-ticket-booking/
├── backend/                 Express API, Prisma, Jest tests
│   ├── prisma/              Schema, migrations, seed
│   ├── src/modules/         auth, events, bookings
│   └── tests/integration/   HTTP-level tests
├── frontend/                React + Vite SPA
├── docs/screenshots/        Application screenshots
├── prompts/                 Raw AI session exports (unedited)
├── skill/                   Frontend visual style guide
└── docker-compose.yml       Local PostgreSQL
```

---

## Prerequisites

- Node.js 22+
- npm
- Docker (for local PostgreSQL), **or** a PostgreSQL instance you already run
- Git

---

## Setup and run locally

### 1. Clone the repository

```bash
git clone https://github.com/SurajSakhare100/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

This starts Postgres 17 on port `5432` with:

- database: `event_ticket_booking`
- user / password: `postgres` / `postgres`

Create a matching test database once (used by Jest integration tests):

```bash
docker compose exec postgres psql -U postgres -c "CREATE DATABASE event_ticket_booking_test;"
```

If you use a local Postgres install instead of Docker, create both databases yourself and update the URLs in `backend/.env`.

### 3. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

API: **http://localhost:5000**  
Health: **http://localhost:5000/api/health**

`backend/.env.example`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/event_ticket_booking?schema=public"
TEST_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/event_ticket_booking_test?schema=public"
JWT_SECRET="replace-with-a-strong-random-secret"
JWT_EXPIRES_IN="1d"
PORT=5000
NODE_ENV=development
CORS_ORIGIN="http://localhost:5173"
```

### 4. Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App: **http://localhost:5173**

`frontend/.env.example`:

```
VITE_API_URL="http://localhost:5000/api"
```

The frontend default API port is **5000**, matching `PORT` in the backend env. If you change the API port, update `VITE_API_URL` as well.

### 5. Demo accounts (after seed)

| Role | Email | Password |
| --- | --- | --- |
| Customer | `user@eventhub.com` | `User@123` |
| Admin | `admin@eventhub.com` | `Admin@123` |

Seed also creates eight sample events (concert, conference, sports, theatre), including a sold-out event, plus demo bookings for the customer.

---

## Running tests

From `backend/`:

```bash
npm test                 # unit + integration
npm run test:unit
npm run test:integration
npm run test:coverage
```

Integration tests use `TEST_DATABASE_URL`. They need PostgreSQL running and the test database created.

---

## API reference

Base URL: `http://localhost:5000/api`

Protected routes require:

```
Authorization: Bearer <token>
```

### Auth

| Method | Endpoint | Access | Body |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | `{ "name", "email", "password" }` |
| POST | `/auth/login` | Public | `{ "email", "password" }` |
| GET | `/auth/me` | Authenticated | — |

### Events (protected)

| Method | Endpoint | Access | Notes |
| --- | --- | --- | --- |
| GET | `/events` | User | Upcoming events only |
| GET | `/events/search` | User | Query: `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| POST | `/events` | Admin | Create event |
| PUT | `/events/:id` | Admin | Update event |
| DELETE | `/events/:id` | Admin | Delete event |

Event payload fields: `eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, `seatsAvailable`.

### Bookings (protected)

| Method | Endpoint | Access | Body / notes |
| --- | --- | --- | --- |
| POST | `/events/:id/book` | User | `{ "tickets": 2 }` |
| POST | `/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| GET | `/bookings/me` | User | Current user's bookings |
| POST | `/bookings/:id/cancel` | Owner | Cancel if event has not started |

---

## Test report

Run date: **13 December 2026**

```
Test Suites: 6 passed, 6 total
Tests:       56 passed, 56 total
Time:        ~3.4 s
```

**Coverage** (`npm run test:coverage` in `backend/`):

| Metric | Coverage |
| --- | --- |
| Statements | 93.39% (311 / 333) |
| Lines | 93.37% (310 / 332) |
| Functions | 96.07% (49 / 51) |
| Branches | 71.23% (104 / 146) |

**Suites**

| File | Kind |
| --- | --- |
| `src/modules/auth/auth.test.ts` | Unit — register, login, hashing, JWT middleware, role guards |
| `src/modules/events/events.test.ts` | Unit — unique event codes, upcoming list, search, admin updates |
| `src/modules/bookings/bookings.test.ts` | Unit — ticket validation, past events, cancel rules, seat restore |
| `tests/integration/auth.integration.test.ts` | HTTP — `/api/auth/register`, `/login`, `/me` |
| `tests/integration/events.integration.test.ts` | HTTP — CRUD, search, 401/403 |
| `tests/integration/bookings.integration.test.ts` | HTTP — book, add-seats, my bookings, cancel |

TDD is visible in git: failing tests were committed first (`test(auth)`, `test(events)`, `test(bookings)`), then the matching `feat(...)` implementations.

---

## My AI Usage

### Tools

- **Gemini (Google Antigravity / Gemini agent)** — primary coding assistant for backend TDD, Prisma schema, API modules, React UI, and most commits.
- **Cursor Grok** — README, screenshot docs, and a pass over setup instructions against the assessment PDF.

Raw, unedited session exports live in [`prompts/`](prompts/) as the tools saved them:

- `prompts/antigravity-session.jsonl` — Gemini / Antigravity (main build)
- `prompts/cursor-grok-session.jsonl` — Cursor Grok (README and deliverable check)

They were not summarised or rewritten. Credentials in tool output may be redacted; the rest is the original export.

### How they were used

- **Planning:** Gemini read the assessment PDF and proposed module layout (auth → events → bookings), Prisma models, and JWT + RBAC.
- **TDD:** I asked for failing tests first (Red), then implementation (Green), then small refactors. Commit messages describe that sequence.
- **Boilerplate:** Express app shell, Zod schemas, Jest + Supertest setup, Prisma seed, Vite/React scaffolding.
- **Frontend:** Style guide in `skill/SKILL.md`, app shell, dashboard, booking modal, My Bookings, and admin console.
- **Docs:** Cursor Grok mapped README sections to the PDF (setup, screenshots, AI usage, test report) and linked the four application screenshots.

I did not paste another repository as the solution. I reviewed generated code, ran tests, and adjusted business rules (unique event codes, past-event booking, cancel-once, seat restoration).

### Reflection

AI sped up scaffolding and helped keep Red-Green commits consistent. The useful part of the work was specifying rules clearly, checking generated tests against the PDF, and fixing gaps (search route order vs `/:id`, CORS, seed data, UI wrapping). For an interview I can walk through the booking service, the unique event-code check, and why event search is registered before `/:id`.

Every commit that used AI includes a `Co-authored-by` trailer, for example:

```
Co-authored-by: Gemini <noreply@gemini.google.com>
```

---

## Deployment (optional)

- **Frontend:** Vercel — [https://events-incubyte.vercel.app](https://events-incubyte.vercel.app)
- **Backend:** Docker image in `backend/Dockerfile` (`prisma migrate deploy` then `node dist/src/server.js`). Set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN` in the host environment.

---

## How to submit

1. Public GitHub link: https://github.com/SurajSakhare100/event-ticket-booking
2. Or a git bundle from the repo root:

```bash
git bundle create suraj-balasaheb-sakhare.bundle --all
git bundle verify suraj-balasaheb-sakhare.bundle
```
