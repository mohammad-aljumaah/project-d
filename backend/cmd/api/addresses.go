package main

import (
	"errors"
	"net/http"
	"project-d-backend/backend/internal/store"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type addressPayload struct {
	Label          *string  `json:"label" validate:"omitempty,max=50"`
	Latitude       *float64 `json:"latitude" validate:"omitempty"`
	Longitude      *float64 `json:"longitude" validate:"omitempty"`
	Governorate    string   `json:"governorate" validate:"required,max=100"`
	Area           string   `json:"area" validate:"required,max=100"`
	Block          string   `json:"block" validate:"required,max=50"`
	Street         string   `json:"street" validate:"required,max=100"`
	BuildingNumber string   `json:"building_number" validate:"required,max=50"`
	Floor          *string  `json:"floor" validate:"omitempty,max=50"`
	Apartment      *string  `json:"apartment" validate:"omitempty,max=50"`
	Notes          *string  `json:"notes" validate:"omitempty,max=500"`
	IsDefault      bool     `json:"is_default"`
}

func (app *application) listAddressesHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	addresses, err := app.store.Address.GetByUserID(r.Context(), user.Id)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
	if err := app.jsonResponse(w, http.StatusOK, addresses); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) createAddressHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	var payload addressPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	address := &store.Address{
		UserID:         user.Id,
		Label:          payload.Label,
		Latitude:       payload.Latitude,
		Longitude:      payload.Longitude,
		Governorate:    payload.Governorate,
		Area:           payload.Area,
		Block:          payload.Block,
		Street:         payload.Street,
		BuildingNumber: payload.BuildingNumber,
		Floor:          payload.Floor,
		Apartment:      payload.Apartment,
		Notes:          payload.Notes,
		IsDefault:      payload.IsDefault,
	}

	if err := app.store.Address.Create(r.Context(), address); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
	if err := app.jsonResponse(w, http.StatusCreated, address); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) updateAddressHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	addressID, err := uuid.Parse(chi.URLParam(r, "addressID"))
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	var payload addressPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	address := &store.Address{
		ID:             addressID,
		UserID:         user.Id,
		Label:          payload.Label,
		Latitude:       payload.Latitude,
		Longitude:      payload.Longitude,
		Governorate:    payload.Governorate,
		Area:           payload.Area,
		Block:          payload.Block,
		Street:         payload.Street,
		BuildingNumber: payload.BuildingNumber,
		Floor:          payload.Floor,
		Apartment:      payload.Apartment,
		Notes:          payload.Notes,
		IsDefault:      payload.IsDefault,
	}

	if err := app.store.Address.Update(r.Context(), address); err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}
	if err := app.jsonResponse(w, http.StatusOK, address); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) deleteAddressHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	addressID, err := uuid.Parse(chi.URLParam(r, "addressID"))
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	if err := app.store.Address.Delete(r.Context(), addressID, user.Id); err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}
	if err := app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) setDefaultAddressHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	addressID, err := uuid.Parse(chi.URLParam(r, "addressID"))
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	if err := app.store.Address.SetDefault(r.Context(), addressID, user.Id); err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}
	if err := app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}
