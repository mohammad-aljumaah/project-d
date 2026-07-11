package main

import (
	"net/http"
	"project-d-backend/internal/store"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"go.uber.org/zap"
)

type application struct {
	config config
	store  store.Storage
	logger *zap.SugaredLogger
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

func (app *application) mount() http.Handler {
	mux := chi.NewRouter()

	mux.Use(middleware.RequestID)
	mux.Use(middleware.RealIP)
	mux.Use(middleware.Logger)
	mux.Use(middleware.Recoverer)

	mux.Use(middleware.Timeout(60 * time.Second))

	mux.Route("/v1", func(r chi.Router) {
		r.Get("/health", app.healthCheckHandler)

		r.Route("/accounts", func(r chi.Router) {

			// Public Routes
			r.Route("/{userID}", func(r chi.Router) {
				r.Use(app.usersContextMiddleware)

				r.Get("/", app.getUserHandler)

			})

			// Private Routes
			r.Route("/current", func(r chi.Router) {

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

			// Public Routes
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
