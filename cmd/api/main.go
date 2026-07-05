package main

import (
	"log"
	"project-d-backend/internal/db"
	"project-d-backend/internal/env"
	"project-d-backend/internal/store"
)

const version = "0.0.1"

type application struct {
	config config
	store  store.Storage
}

type config struct {
	addr string
	db   dbConfig
	env  string
}

type dbConfig struct {
	addr         string
	maxOpenConns int
	maxIdleConns int
	maxIdleTime  string
}

func main() {
	cfg := config{
		addr: env.GetString("ADDR", ":8080"),
		db: dbConfig{
			addr:         env.GetString("DB_ADDR", "localhost:5432"),
			maxOpenConns: env.GetInt("DB_MAX_OPEN_CONNS", 10),
			maxIdleConns: env.GetInt("DB_MAX_IDLE_CONNS", 10),
			maxIdleTime:  env.GetString("DB_MAX_IDLE_TIME", "15m"),
		},
		env: env.GetString("ENV", "development"),
	}

	newDB, err := db.New(
		cfg.db.addr,
		cfg.db.maxOpenConns,
		cfg.db.maxIdleConns,
		cfg.db.maxIdleTime,
	)

	if err != nil {
		log.Fatal(err)
	}

	defer newDB.Close()

	log.Println("Connected to database")

	newStorage := store.NewStorage(newDB)

	app := &application{
		config: cfg,
		store:  newStorage,
	}

	mux := app.mount()

	log.Fatal(app.run(mux))
}
