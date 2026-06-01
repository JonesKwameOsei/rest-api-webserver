# Backend — Go REST API

Go 1.22 + Gin web server backed by PostgreSQL. Exposes a versioned REST API for student CRUD operations.

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Go | 1.22+ | [Download](https://go.dev/dl/) |
| PostgreSQL | 14+ | Running locally or via Docker |
| `migrate` CLI | latest | See install command below |

Install the `migrate` CLI (required for DB migrations):

```bash
go install github.com/golang-migrate/migrate/v4/cmd/migrate@latest
```

## Environment Setup

Copy the example env file and fill in your real values:

```bash
cp .env.example .env
```

Open `backend/.env` and set your actual PostgreSQL password:

```env
PORT=8080
DATABASE_URL=postgres://postgres:<your-password>@localhost:5432/students_db?sslmode=disable
APP_ENV=development
LOG_LEVEL=info
```

> `.env` is gitignored and will never be committed. `.env.example` is the safe template kept in source control.

## Database Setup

Create the database in PostgreSQL (run once):

```bash
psql -U postgres -c "CREATE DATABASE students_db;"
```

Run migrations to create the `students` table:

```bash
# from backend/
make migrate-up
```

To roll back:

```bash
make migrate-down
```

## Running the Server

```bash
# install / tidy dependencies
make deps

# run in development mode
make run
```

The server starts on `http://localhost:8080`.

Verify it is healthy:

```bash
curl http://localhost:8080/healthcheck
# {"status":"ok","database":true}
```

## Building a Binary

```bash
make build
# produces bin/api
./bin/api
```

## Running Tests

```bash
# run all tests with verbose output
make test

# run tests and open an HTML coverage report
make test-coverage

# run a single test by name
go test -v -run TestFunctionName ./handlers/
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/healthcheck` | Health + DB connectivity check |
| `POST` | `/api/v1/students` | Create a new student |
| `GET` | `/api/v1/students` | List all students |
| `GET` | `/api/v1/students/:id` | Get student by ID |
| `PUT` | `/api/v1/students/:id` | Update a student |
| `DELETE` | `/api/v1/students/:id` | Delete a student |

### Example request

```bash
curl -X POST http://localhost:8080/api/v1/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","age":22}'
```

## Project Structure

```
backend/
├── main.go                  # entry point — wires config → DB → handlers → router → server
├── config/config.go         # reads all config from environment variables
├── models/student.go        # Student struct + request types with validation tags
├── repository/student_repo.go  # raw SQL queries — no ORM
├── handlers/
│   ├── student.go           # CRUD handlers
│   └── health.go            # /healthcheck handler
├── router/router.go         # route registration
├── migrations/              # .up.sql / .down.sql files
├── Makefile
├── go.mod
└── .env.example
```

## Makefile Reference

```bash
make deps          # go mod tidy + download
make run           # go run main.go
make build         # compile to bin/api
make test          # go test -v ./...
make test-coverage # test + HTML coverage report
make migrate-up    # apply all pending migrations
make migrate-down  # roll back last migration
```
