include .env

MIGRATIONS_PATH = ./cmd/migrate/migrations

.PHONY: build
build:
	go build -o bin/api ./cmd/api

.PHONY: run
run: build
	./bin/api

.PHONY: migrate-up
migrate-up:
	migrate -path $(MIGRATIONS_PATH) -database "$(DB_URL)" up

.PHONY: migrate-down
migrate-down:
	migrate -path $(MIGRATIONS_PATH) -database "$(DB_URL)" down 1

.PHONY: migration
migration:
	migrate create -seq -ext sql -dir $(MIGRATIONS_PATH) $(name)

.PHONY: seed
seed:
	@set DB_ADDR=postgres://admin:adminpass@localhost:5433/social?sslmode=disable&& go run cmd/migrate/seed/main.go