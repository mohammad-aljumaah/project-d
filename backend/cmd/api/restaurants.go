package main

import (
	"errors"
	"net/http"
	"project-d-backend/backend/internal/store"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

func (app *application) listRestaurantsHandler(w http.ResponseWriter, r *http.Request) {
	restaurants, err := app.store.Branches.ListRestaurants(r.Context())
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
	if err := app.jsonResponse(w, http.StatusOK, restaurants); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) getRestaurantHandler(w http.ResponseWriter, r *http.Request) {
	branchID, err := uuid.Parse(chi.URLParam(r, "branchId"))
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	restaurant, err := app.store.Branches.GetRestaurantDetail(r.Context(), branchID)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, restaurant); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) getRestaurantMenuHandler(w http.ResponseWriter, r *http.Request) {
	branchID, err := uuid.Parse(chi.URLParam(r, "branchId"))
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	menu, err := app.store.Items.GetMenu(r.Context(), branchID)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, menu); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}
