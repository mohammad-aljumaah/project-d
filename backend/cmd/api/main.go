package main

import (
	"database/sql"
	"project-d-backend/backend/internal/auth"
	"project-d-backend/backend/internal/db"
	"project-d-backend/backend/internal/env"
	"project-d-backend/backend/internal/notify"
	ratelimiter2 "project-d-backend/backend/internal/ratelimiter"
	"project-d-backend/backend/internal/store"
	cache2 "project-d-backend/backend/internal/store/cache"
	"time"

	"github.com/go-redis/redis/v8"
	"go.uber.org/zap"
)

const version = "0.0.1"

func main() {
	cfg := config{
		addr:        env.GetString("APP_ADDR", ":8080"),
		apiURL:      env.GetString("APP_EXTERNAL_URL", "http://localhost:8080"),
		frontendURL: env.GetString("APP_FRONTEND_URL", "http://localhost:5173"),
		db: dbConfig{
			addr:         env.GetString("DATABASE_URL", "postgres://admin:adminPass@localhost:5433/project-d?sslmode=disable"),
			maxOpenConns: env.GetInt("DATABASE_MAX_OPEN_CONNECTIONS", 30),
			maxIdleConns: env.GetInt("DATABASE_MAX_IDLE_CONNECTIONS", 30),
			maxIdleTime:  env.GetString("DATABASE_MAX_IDLE_TIME", "15m"),
		},
		redisCfg: redisConfig{
			addr:    env.GetString("REDIS_ADDR", "localhost:6379"),
			pw:      env.GetString("REDIS_PASSWORD", ""),
			db:      env.GetInt("REDIS_DB", 0),
			enabled: env.GetBool("REDIS_ENABLED", false),
		},
		env: env.GetString("APP_ENV", "development"),
		mail: mailConfig{
			exp:       time.Hour * 24 * 3, // 3 days
			fromEmail: env.GetString("MAIL_FROM_EMAIL", ""),
			sendGrid: sendGridConfig{
				apiKey: env.GetString("SENDGRID_API_KEY", ""),
			},
			mailTrap: mailTrapConfig{
				apiKey: env.GetString("MAILTRAP_API_KEY", ""),
			},
		},
		auth: authConfig{
			accessToken: accessTokenConfig{
				secret:     env.GetString("AUTH_ACCESS_TOKEN_SECRET", "example"),
				expiration: env.GetDuration("AUTH_ACCESS_TOKEN_EXPIRATION", time.Hour*24*3),
				issuer:     env.GetString("AUTH_ACCESS_TOKEN_ISSUER", "Project-D"),
			},
			refreshToken: refreshTokenConfig{
				expiration: env.GetDuration("AUTH_REFRESH_TOKEN_EXPIRATION", time.Hour*24*30),
			},
		},
		rateLimiter: ratelimiter2.Config{
			RequestsPerTimeFrame: env.GetInt("RATE_LIMITER_REQUESTS_PER_WINDOW", 20),
			TimeFrame:            env.GetDuration("RATE_LIMITER_WINDOW", time.Second*5),
			Enabled:              env.GetBool("RATE_LIMITER_ENABLED", true),
		},
	}

	// Logger

	logger := zap.Must(zap.NewProduction()).Sugar()
	defer func(logger *zap.SugaredLogger) {
		err := logger.Sync()
		if err != nil {
			logger.Error(err)
		}
	}(logger)

	// Main Database
	dbConfig, err := db.New(
		cfg.db.addr,
		cfg.db.maxOpenConns,
		cfg.db.maxIdleConns,
		cfg.db.maxIdleTime,
	)
	if err != nil {
		logger.Fatal(err)
	}

	defer func(dbConfig *sql.DB) {
		err := dbConfig.Close()
		if err != nil {
			logger.Error(err)
		}
	}(dbConfig)
	logger.Info("database connection pool established")

	// Cache
	var rdb *redis.Client
	if cfg.redisCfg.enabled {
		rdb = cache2.NewRedisClient(cfg.redisCfg.addr, cfg.redisCfg.pw, cfg.redisCfg.db)
		logger.Info("redis cache connection established")

		defer func(rdb *redis.Client) {
			err := rdb.Close()
			if err != nil {
				logger.Error(err)
			}
		}(rdb)
	}

	// Rate limiter
	rateLimiter := ratelimiter2.NewFixedWindowLimiter(
		cfg.rateLimiter.RequestsPerTimeFrame,
		cfg.rateLimiter.TimeFrame,
	)

	// Mailer
	// mailer := mailer.NewSendgrid(cfg.mail.sendGrid.apiKey, cfg.mail.fromEmail)
	//mailtrap, err := mailer.NewMailTrapClient(cfg.mail.mailTrap.apiKey, cfg.mail.fromEmail)
	//if err != nil {
	//	logger.Fatal(err)
	//}

	// Authenticator
	jwtAuthenticator := auth.NewJWTAuthenticator(
		cfg.auth.accessToken.secret,
		cfg.auth.accessToken.issuer,
		cfg.auth.accessToken.issuer,
	)

	newStorage := store.NewStorage(dbConfig)
	cacheStorage := cache2.NewRedisStorage(rdb)

	app := &application{
		config:       cfg,
		store:        newStorage,
		cacheStorage: cacheStorage,
		logger:       logger,
		//mailer:        mailtrap,
		authenticator: jwtAuthenticator,
		rateLimiter:   rateLimiter,
		sender:        notify.ConsoleSender{Logger: logger},
	}

	mux := app.mount()

	logger.Fatal(app.run(mux))
}
