package main

import (
	"project-d-backend/internal/db"
	"project-d-backend/internal/env"
	"project-d-backend/internal/store"

	"go.uber.org/zap"
)

const version = "0.0.1"

func main() {
	cfg := config{
		addr: env.GetString("ADDR", ":8080"),
		db: dbConfig{
			addr:         env.GetString("DB_ADDR", "postgres://admin:adminPass@localhost:5433/social?sslmode=disable"),
			maxOpenConns: env.GetInt("DB_MAX_OPEN_CONNS", 10),
			maxIdleConns: env.GetInt("DB_MAX_IDLE_CONNS", 10),
			maxIdleTime:  env.GetString("DB_MAX_IDLE_TIME", "15m"),
		},
		env: env.GetString("ENV", "development"),
	}

	// Logger

	logger := zap.Must(zap.NewProduction()).Sugar()
	defer logger.Sync()

	// Database
	newDB, err := db.New(
		cfg.db.addr,
		cfg.db.maxOpenConns,
		cfg.db.maxIdleConns,
		cfg.db.maxIdleTime,
	)

	if err != nil {
		logger.Fatal(err)
	}

	defer newDB.Close()

	logger.Info("Connected to database")

	newStorage := store.NewStorage(newDB)

	app := &application{
		config: cfg,
		store:  newStorage,
		logger: logger,
	}

	mux := app.mount()

	logger.Fatal(app.run(mux))
}
