package main

import (
	"errors"
	"net/http"
	"project-d-backend/backend/internal/store"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type createOrderPayload struct {
	BranchID            string  `json:"branch_id" validate:"required"`
	AddressID           string  `json:"address_id" validate:"required"`
	PaymentMethod       string  `json:"payment_method" validate:"required"`
	VoucherCode         *string `json:"voucher_code"`
	IncludeCutlery      bool    `json:"include_cutlery"`
	SpecialInstructions *string `json:"special_instructions"`
	Items               []struct {
		ItemID   string  `json:"item_id" validate:"required"`
		Quantity int     `json:"quantity" validate:"required,min=1"`
		Notes    *string `json:"notes"`
	} `json:"items" validate:"required,min=1,dive"`
}

func (app *application) createOrderHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	var payload createOrderPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	branchID, err := uuid.Parse(payload.BranchID)
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	addressID, err := uuid.Parse(payload.AddressID)
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	items := make([]store.CreateOrderItemInput, 0, len(payload.Items))
	for _, payloadItem := range payload.Items {
		itemID, err := uuid.Parse(payloadItem.ItemID)
		if err != nil {
			app.badRequestResponse(w, r, err)
			return
		}

		items = append(items, store.CreateOrderItemInput{
			ItemID:   itemID,
			Quantity: payloadItem.Quantity,
			Notes:    payloadItem.Notes,
		})
	}

	order, err := app.store.Orders.CreateFromCart(r.Context(), store.CreateOrderInput{
		UserID:              user.Id,
		BranchID:            branchID,
		AddressID:           addressID,
		VoucherCode:         payload.VoucherCode,
		IncludeCutlery:      payload.IncludeCutlery,
		SpecialInstructions: payload.SpecialInstructions,
		Items:               items,
	})
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.badRequestResponse(w, r, err)
		}
		return
	}

	if err := app.jsonResponse(w, http.StatusCreated, order); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) listOrdersHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	orders, err := app.store.Orders.GetByUserID(r.Context(), user.Id)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, orders); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func (app *application) getOrderHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	orderID, err := uuid.Parse(chi.URLParam(r, "orderId"))
	if err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	order, err := app.store.Orders.GetByID(r.Context(), orderID, user.Id)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.notFoundResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	if err := app.jsonResponse(w, http.StatusOK, order); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}
