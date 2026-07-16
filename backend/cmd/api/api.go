package main

import (
	"net/http"
	"project-d-backend/backend/internal/auth"
	"project-d-backend/backend/internal/env"
	"project-d-backend/backend/internal/ratelimiter"
	"project-d-backend/backend/internal/store"
	"project-d-backend/backend/internal/store/cache"
	"time"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"go.uber.org/zap"
)

type application struct {
	config       config
	store        store.Storage
	cacheStorage cache.Storage
	logger       *zap.SugaredLogger
	//mailer        mailer.Client
	authenticator auth.Authenticator
	rateLimiter   ratelimiter.Limiter
}

type config struct {
	addr        string
	db          dbConfig
	env         string
	apiURL      string
	mail        mailConfig
	frontendURL string
	auth        authConfig
	redisCfg    redisConfig
	rateLimiter ratelimiter.Config
}

type redisConfig struct {
	addr    string
	pw      string
	db      int
	enabled bool
}

type authConfig struct {
	accessToken  accessTokenConfig
	refreshToken refreshTokenConfig
}

type accessTokenConfig struct {
	secret     string
	expiration time.Duration
	issuer     string
}

type refreshTokenConfig struct {
	expiration time.Duration
}

type mailConfig struct {
	sendGrid  sendGridConfig
	mailTrap  mailTrapConfig
	fromEmail string
	exp       time.Duration
}

type mailTrapConfig struct {
	apiKey string
}

type sendGridConfig struct {
	apiKey string
}

type dbConfig struct {
	addr         string
	maxOpenConns int
	maxIdleConns int
	maxIdleTime  string
}

func (app *application) mount() http.Handler {
	mux := chi.NewRouter()

	mux.Use(middleware.RequestID)
	// mux.Use(middleware.RealIP)
	mux.Use(middleware.Logger)
	mux.Use(middleware.Recoverer)

	mux.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{env.GetString("CORS_ALLOWED_ORIGIN", "http://localhost:5174")},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: false,
		MaxAge:           300,
	}))

	if app.config.rateLimiter.Enabled {
		mux.Use(app.RateLimiterMiddleware)
	}

	mux.Use(middleware.Timeout(60 * time.Second))

	mux.Route("/v1", func(r chi.Router) {
		r.Get("/health", app.healthCheckHandler)

		r.Route("/accounts", func(r chi.Router) {

			// Public Auth Routes
			r.Route("/auth", func(r chi.Router) {

				r.Post("/register", app.registerUserHandler)
				r.Post("/login", app.loginUserHandler)
				r.Post("/refresh", app.refreshTokenHandler)
				r.Post("/logout", app.logoutUserHandler)

				r.Route("/{provider}", func(r chi.Router) {
					// GET /callback
				})

				r.Route("/verification", func(r chi.Router) {
					r.Route("/email", func(r chi.Router) {
						r.Post("/verify", app.verifyEmailTokenHandler)
					})
				})

			})

			// Private Authenticated Routes
			r.Route("/current", func(r chi.Router) {
				r.Use(app.AccessTokenMiddleware)

				r.Get("/", app.getUserHandler)
				r.Patch("/", app.updateUserHandler)
				r.Delete("/", app.deleteUserHandler)

				r.Route("/verification", func(r chi.Router) {

					r.Route("/email", func(r chi.Router) {
						r.Post("/send", app.sendEmailVerificationHandler)
					})

					r.Route("/phone", func(r chi.Router) {
						r.Post("/send", app.sendPhoneVerificationHandler)
						r.Post("/verify", app.verifyPhoneTokenHandler)
					})
				})

				r.Route("/addresses", func(r chi.Router) {

				})
			})

			// Public Profile Routes
			r.Route("/{userID}", func(r chi.Router) {
				r.Use(app.usersContextMiddleware)

				r.Get("/", app.getUserHandler)

			})

		})

		r.Route("/restaurants", func(r chi.Router) {

			r.Route("/{companyId}", func(r chi.Router) {

				r.Route("/branches/{branchId}", func(r chi.Router) {

				})
			})
		})

		r.Route("/orders", func(r chi.Router) {

		})

		r.Route("/vouchers", func(r chi.Router) {

		})
	})

	return mux
}

func (app *application) run(mux http.Handler) error {

	srv := &http.Server{
		Addr:         app.config.addr,
		Handler:      mux,
		WriteTimeout: time.Second * 30,
		ReadTimeout:  time.Second * 10,
		IdleTimeout:  time.Minute,
	}

	app.logger.Infow("server has started", "addr", app.config.addr, "env", app.config.env)

	return srv.ListenAndServe()
}
