APP_NAME := api
BIN_DIR  := bin

.PHONY: run build test test-coverage deps migrate-up migrate-down

run:
	go run main.go

build:
	go build -o $(BIN_DIR)/$(APP_NAME) main.go

test:
	go test -v ./...

test-coverage:
	go test -v -coverprofile=coverage.out ./...
	go tool cover -html=coverage.out

deps:
	go mod tidy && go mod download

migrate-up:
	migrate -path migrations -database "$(DATABASE_URL)" up

migrate-down:
	migrate -path migrations -database "$(DATABASE_URL)" down
