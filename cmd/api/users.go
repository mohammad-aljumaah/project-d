package main

import (
	"context"
	"errors"
	"net/http"
	"project-d-backend/internal/store"

	"github.com/google/uuid"
)

type userKey string

const userContext userKey = "user"

func (app *application) usersContextMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		idParam := r.Context().Value("userID")

		id, err := uuid.Parse(idParam.(string))
		if err != nil {
			app.BadRequestResponse(w, r, err)
			return
		}

		ctx := r.Context()

		user, err := app.store.Users.GetByID(ctx, id)

		if err != nil {
			switch {
			case errors.Is(err, store.ErrNotFound):
				app.NotFoundResponse(w, r, err)
			default:
				app.InternalServerErrorResponse(w, r, err)
			}
			return
		}

		ctx = context.WithValue(ctx, userContext, user)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func getUserFromContext(r *http.Request) *store.User {
	return r.Context().Value(userContext).(*store.User)
}

func (app *application) getUserHandler(w http.ResponseWriter, r *http.Request) {

	user := getUserFromContext(r)

	if err := app.jsonResponse(w, http.StatusOK, user); err != nil {
		app.InternalServerErrorResponse(w, r, err)
		return
	}
}

type UserUpdatePayload struct {
	FirstName *string `json:"first_name" validate:"required,min=2,max=100"`
	LastName  *string `json:"last_name"  validate:"required,min=2,max=100"`
}

func (app *application) updateUserHandler(w http.ResponseWriter, r *http.Request) {

	user := getUserFromContext(r)

	var payload UserUpdatePayload
	if err := readJSON(w, r, &payload); err != nil {
		app.BadRequestResponse(w, r, err)
		return
	}

	if err := Validate.Struct(payload); err != nil {
		app.BadRequestResponse(w, r, err)
		return
	}

	if payload.FirstName != nil {
		user.FirstName = payload.FirstName
	}

	if payload.LastName != nil {
		user.LastName = payload.LastName
	}

	ctx := r.Context()

	err := app.store.Users.Update(ctx, user)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.NotFoundResponse(w, r, err)
		default:
			app.InternalServerErrorResponse(w, r, err)
		}
		return
	}

	if err = app.jsonResponse(w, http.StatusOK, user); err != nil {
		app.InternalServerErrorResponse(w, r, err)
		return
	}
}

func (app *application) deleteUserHandler(w http.ResponseWriter, r *http.Request) {

	user := getUserFromContext(r)

	ctx := r.Context()

	err := app.store.Users.Delete(ctx, user.ID)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.NotFoundResponse(w, r, err)

		default:
			app.InternalServerErrorResponse(w, r, err)
		}
		return
	}

	if err = app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.InternalServerErrorResponse(w, r, err)
		return
	}
}
