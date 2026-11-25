package main

import (
	"errors"
	"net/http"
	"project-d-backend/backend/internal/store"
	"strings"

	"github.com/google/uuid"
)

type validateVoucherPayload struct {
	Code         string `json:"code" validate:"required"`
	SubtotalFils int    `json:"subtotal_fils" validate:"required,min=0"`
	BranchID     string `json:"branch_id" validate:"required"`
}

func (app *application) validateVoucherHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	var payload validateVoucherPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	payload.Code = strings.ToUpper(strings.TrimSpace(payload.Code))

	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	branchID, err := uuid.Parse(payload.BranchID)
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	result, err := app.store.Vouchers.ValidateCode(r.Context(), user.Id, payload.Code, payload.SubtotalFils, branchID)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	if !result.Valid {
		app.badRequestResponse(w, r, errors.New(result.Message))
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, result); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}
