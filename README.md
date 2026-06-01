# Student CRUD REST API

A full-stack web application exposing a versioned REST API for managing student records, backed by PostgreSQL and served by a Go/Gin backend, with a React frontend.

## Table of Contents

- [Student CRUD REST API](#student-crud-rest-api)
  - [Table of Contents](#table-of-contents)
  - [Project Overview](#project-overview)
  - [Stack](#stack)
  - [Architecture](#architecture)
  - [API Routes](#api-routes)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
    - [1. Configure environment variables](#1-configure-environment-variables)
    - [2. Create the database](#2-create-the-database)
    - [3. Run database migrations](#3-run-database-migrations)
    - [4. Install dependencies](#4-install-dependencies)
    - [5. Start the server](#5-start-the-server)
  - [Frontend Setup](#frontend-setup)
    - [1. Install dependencies](#1-install-dependencies)
    - [2. Start the dev server](#2-start-the-dev-server)
  - [Running Tests](#running-tests)
  - [Database Migrations](#database-migrations)
  - [Environment Variables](#environment-variables)
  - [Postman Collection](#postman-collection)

---

## Project Overview

This project implements a CRUD REST API for students, following the [Twelve-Factor App](https://12factor.net/) methodology and REST API best practices.

**What you can do:**

- Add a new student
- Retrieve all students
- Retrieve a student by ID
- Update an existing student's information
- Delete a student record

All configuration (database URL, port, log level) is passed via environment variables — nothing is hard-coded.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Backend language | Go 1.22 |
| Web framework | Gin |
| Database | PostgreSQL 14+ |
| DB driver | `lib/pq` (no ORM) |
| Logging | `log/slog` — structured JSON |
| Migrations | `golang-migrate` CLI |
| Frontend | React 18 |
| Build tool | Vite 5 |

**Dependencies are explicitly declared in:**
- Backend: [`backend/go.mod`](backend/go.mod)
- Frontend: [`frontend/package.json`](frontend/package.json)

---

## Architecture

```
rest-api-webserver/
├── backend/
│   ├── main.go                     # entry point — wires config → DB → handlers → router → server
│   ├── config/config.go            # reads all config from environment variables
│   ├── models/student.go           # Student struct + request types with validation tags
│   ├── repository/student_repo.go  # raw SQL — no ORM
│   ├── handlers/
│   │   ├── student.go              # CRUD handlers
│   │   └── health.go               # /healthcheck handler
│   ├── router/router.go            # route registration
│   ├── migrations/                 # .up.sql / .down.sql files
│   ├── Makefile
│   ├── go.mod
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 # root component — list, create, edit state
│   │   ├── api/students.js         # fetch wrappers for all 5 CRUD endpoints
│   │   └── components/
│   │       └── StudentForm.jsx     # shared form for create and edit
│   ├── vite.config.js              # proxy /api → localhost:8080
│   └── package.json
└── postman/
    └── students-api.postman_collection.json
```

**Request flow:**

```bash
Browser → React (port 5173)
            ↓ proxy /api/*
         Gin router (port 8080)
            ↓
         handlers/*.go
            ↓
         repository/student_repo.go
            ↓
         PostgreSQL
```

---

## API Routes

| Method | Path | Description |
| -------- | ------ | ------------- |
| `GET` | `/healthcheck` | Returns server + DB health status |
| `POST` | `/api/v1/students` | Create a student |
| `GET` | `/api/v1/students` | List all students |
| `GET` | `/api/v1/students/:id` | Get student by ID |
| `PUT` | `/api/v1/students/:id` | Update a student |
| `DELETE` | `/api/v1/students/:id` | Delete a student |

The API is versioned under `/api/v1/`. All responses are JSON. Logs are emitted as structured JSON to stdout.

---

## Prerequisites

| Tool | Install |
| ------ | --------- |
| Go 1.22+ | https://go.dev/dl/ |
| PostgreSQL 14+ | https://www.postgresql.org/download/ |
| Node.js 18+ | https://nodejs.org/ |
| `migrate` CLI | `go install github.com/golang-migrate/migrate/v4/cmd/migrate@latest` |

---

## Backend Setup

### 1. Configure environment variables

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` — replace `password` with your actual PostgreSQL password:

```env
PORT=8080
DATABASE_URL=postgres://postgres:<your-password>@localhost:5432/students_db?sslmode=disable
APP_ENV=development
LOG_LEVEL=info
```

> `.env` is gitignored and will never be committed. `.env.example` is the template kept in source control.

### 2. Create the database

```bash
psql -U postgres -c "CREATE DATABASE students_db;"
```

### 3. Run database migrations

```bash
cd backend
make migrate-up
```

This creates the `students` table. To roll back: `make migrate-down`.

### 4. Install dependencies

```bash
make deps
```

### 5. Start the server

```bash
make run
```

The server starts on `http://localhost:8080`.

Verify with:

```bash
curl http://localhost:8080/healthcheck
# {"status":"ok","database":true}
```

For a full reference of all Makefile commands, see [backend/README.md](backend/README.md).

---

## Frontend Setup

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Start the dev server

The backend **must be running first** (port 8080).

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Vite proxies all `/api` and `/healthcheck` requests to the backend — no CORS setup required.

For production build and more details, see [frontend/README.md](frontend/README.md).

---

## Running Tests

From the `backend/` directory:

```bash
# run all tests
make test

# run all tests with HTML coverage report
make test-coverage

# run a single test by name
go test -v -run TestFunctionName ./handlers/
```

---

## Database Migrations

Migration SQL files live in `backend/migrations/`. The server does **not** auto-migrate on startup — you must run migrations explicitly.

```bash
# apply all pending migrations
make migrate-up

# roll back the last migration
make migrate-down
```

The `migrate` CLI must be installed and `DATABASE_URL` must be set in your environment (or in `backend/.env`).

Current migrations:

| File | Description |
|------|-------------|
| `001_create_students_table.up.sql` | Creates the `students` table |
| `001_create_students_table.down.sql` | Drops the `students` table |

---

## Environment Variables

All config is read from environment variables — nothing is hard-coded.

| Variable | Example | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgres://postgres:password@localhost:5432/students_db?sslmode=disable` | PostgreSQL connection string |
| `PORT` | `8080` | Port the HTTP server listens on |
| `APP_ENV` | `development` / `production` | Sets Gin to release mode when `production` |
| `LOG_LEVEL` | `debug` / `info` / `warn` / `error` | Minimum log level for structured JSON output |

Copy `backend/.env.example` to `backend/.env` to get started. The `.env` file is gitignored.

---

## Postman Collection

A ready-to-use Postman collection with all six endpoints and example request bodies is included:

```
postman/students-api.postman_collection.json
```

**To import:**

1. Open Postman
2. Click **Import**
3. Select `postman/students-api.postman_collection.json`
4. The `baseUrl` variable is pre-set to `http://localhost:8080`

The collection includes example responses for success and error cases on each endpoint.
