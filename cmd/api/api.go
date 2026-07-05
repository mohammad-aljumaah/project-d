package main

import (
	"log"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func (app *application) mount() http.Handler {
	mux := chi.NewRouter()

	mux.Use(middleware.RequestID)
	mux.Use(middleware.RealIP)
	mux.Use(middleware.Logger)
	mux.Use(middleware.Recoverer)

	mux.Use(middleware.Timeout(60 * time.Second))

	mux.Route("/v1", func(r chi.Router) {
		mux.Get("/health", app.healthCheckHandler)

		mux.Route("/accounts", func(r chi.Router) {

			mux.Route("/auth/{provider}", func(r chi.Router) {
				// GET /callback
			})

			mux.Route("/addresses", func(r chi.Router) {

			})
		})

		mux.Route("/restaurants", func(r chi.Router) {

			mux.Route("/{companyId}", func(r chi.Router) {

				mux.Route("/branches", func(r chi.Router) {

				})
			})
		})

		mux.Route("/orders", func(r chi.Router) {

		})

		mux.Route("/vouchers", func(r chi.Router) {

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

	log.Printf("Sever has started at %s\n", app.config.addr)

	return srv.ListenAndServe()
}
