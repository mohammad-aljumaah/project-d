package main

import (
	"log"
	"project-d-backend/internal/db"
	"project-d-backend/internal/env"
	"project-d-backend/internal/store"
)

func main() {
	addr := env.GetString("DB_ADDR", "postgres://admin:adminPass@localhost:5433/project-d?sslmode=disable")

	conn, err := db.New(addr, 3, 3, "15m")
	if err != nil {
		log.Fatal(err)
	}

	defer conn.Close()

	storage := store.NewStorage(conn)

	db.Seed(storage, conn)
}
