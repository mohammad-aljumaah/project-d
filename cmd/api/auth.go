package main

import (
	"errors"
	"net/http"
	"project-d-backend/internal/store"
)

type registerPayload struct {
	Email       string `json:"email" validate:"required,email,max=254"`
	FirstName   string `json:"first_name" validate:"required,min=2,max=100"`
	LastName    string `json:"last_name" validate:"required,min=2,max=100"`
	PhoneNumber string `json:"phone_number" validate:"required,e164"`
	Password    string `json:"password" validate:"required,min=8,max=72"`
}

func (app *application) registerUserHandler(w http.ResponseWriter, r *http.Request) {

	// Read payload
	var payload registerPayload

	if err := readJSON(w, r, &payload); err != nil {
		app.BadRequestResponse(w, r, err)
		return
	}

	// Validate payload
	if err := Validate.Struct(payload); err != nil {
		app.BadRequestResponse(w, r, err)
		return
	}

	user := &store.User{
		Email:       payload.Email,
		FirstName:   &payload.FirstName,
		LastName:    &payload.LastName,
		PhoneNumber: &payload.PhoneNumber,
	}

	// Hash password
	if err := user.Password.Set(payload.Password); err != nil {
		app.InternalServerErrorResponse(w, r, err)
		return
	}

	ctx := r.Context()

	if err := app.store.Users.Create(ctx, user); err != nil {
		switch {
		case errors.Is(err, store.ErrConflict):
			app.BadRequestResponse(w, r, errors.New("duplicate email"))
		default:
			app.InternalServerErrorResponse(w, r, err)
		}
		return
	}

	// TODO: send email verification

	if err := app.jsonResponse(w, http.StatusCreated, nil); err != nil {
		app.InternalServerErrorResponse(w, r, err)
		return
	}
}

type loginPayload struct {
	Email    string `json:"email" validate:"required,email,max=254"`
	Password string `json:"password" validate:"required,min=8,max=72"`
}

func (app *application) loginUserHandler(w http.ResponseWriter, r *http.Request) {

	// Read Payload
	var payload loginPayload

	if err := readJSON(w, r, &payload); err != nil {
		app.BadRequestResponse(w, r, err)
		return
	}

	// Validate Payload
	if err := Validate.Struct(payload); err != nil {
		app.BadRequestResponse(w, r, err)
		return
	}

}

func (app *application) refreshTokenHandler(w http.ResponseWriter, r *http.Request) {

}

func (app *application) logoutUserHandler(w http.ResponseWriter, r *http.Request) {

}

func (app *application) sendEmailVerificationHandler(w http.ResponseWriter, r *http.Request) {

}

func (app *application) sendPhoneVerificationHandler(w http.ResponseWriter, r *http.Request) {

}

func (app *application) verifyEmailTokenHandler(w http.ResponseWriter, r *http.Request) {

}

func (app *application) verifyPhoneTokenHandler(w http.ResponseWriter, r *http.Request) {

}
