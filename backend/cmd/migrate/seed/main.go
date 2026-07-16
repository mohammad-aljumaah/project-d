package main

import (
	"log"
	db2 "project-d-backend/backend/internal/db"
	"project-d-backend/backend/internal/env"
	"project-d-backend/backend/internal/store"
)

func main() {
	addr := env.GetString("DB_ADDR", "postgres://admin:adminPass@localhost:5433/project-d?sslmode=disable")

	conn, err := db2.New(addr, 3, 3, "15m")
	if err != nil {
		log.Fatal(err)
	}

	defer conn.Close()

	storage := store.NewStorage(conn)

	db2.Seed(storage, conn)
}
