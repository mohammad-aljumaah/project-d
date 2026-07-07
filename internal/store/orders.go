package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type OrderStatus string

const (
	OrderStatusPending        OrderStatus = "pending"
	OrderStatusConfirmed      OrderStatus = "confirmed"
	OrderStatusPreparing      OrderStatus = "preparing"
	OrderStatusOutForDelivery OrderStatus = "out_for_delivery"
	OrderStatusDelivered      OrderStatus = "delivered"
	OrderStatusCancelled      OrderStatus = "cancelled"
)

type Order struct {
	ID                  uuid.UUID   `json:"id"`
	UserID              uuid.UUID   `json:"user_id"`
	BranchID            uuid.UUID   `json:"branch_id"`
	VoucherID           *uuid.UUID  `json:"voucher_id,omitempty"`
	AddressID           *uuid.UUID  `json:"address_id,omitempty"`
	AddressText         string      `json:"address_text"`
	Latitude            *float64    `json:"latitude"`
	Longitude           *float64    `json:"longitude"`
	Status              OrderStatus `json:"status"`
	IncludeCutlery      bool        `json:"include_cutlery"`
	SpecialInstructions *string     `json:"special_instructions,omitempty"`
	SubtotalFils        int         `json:"subtotal_fils"`
	DeliveryFeeFils     int         `json:"delivery_fee_fils"`
	DiscountFils        int         `json:"discount_fils"`
	TotalFils           int         `json:"total_fils"`
	CancelledAt         *time.Time  `json:"cancelled_at,omitempty"`
	CancellationReason  *string     `json:"cancellation_reason,omitempty"`
	CreatedAt           time.Time   `json:"created_at"`
	UpdatedAt           time.Time   `json:"updated_at"`

	Items []OrderItem `json:"items,omitempty"`
}

type OrderItem struct {
	ID            uuid.UUID        `json:"id"`
	OrderID       uuid.UUID        `json:"order_id"`
	ItemID        *uuid.UUID       `json:"item_id,omitempty"`
	ItemName      string           `json:"item_name"`
	UnitPriceFils int              `json:"unit_price_fils"`
	Quantity      int              `json:"quantity"`
	Options       []SelectedOption `json:"options,omitempty"`
	Notes         *string          `json:"notes,omitempty"`
}

type SelectedOption struct {
	GroupName      string `json:"group_name"`       // "Size"
	Name           string `json:"name"`             // "Large"
	ExtraPriceFils int    `json:"extra_price_fils"` // snapshot
}

type OrdersStore struct {
	db *sql.DB
}

func (s *OrdersStore) Create(ctx context.Context, o *Order) error {

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
        INSERT INTO orders (
            user_id, branch_id, voucher_id, address_id, address_text,
            latitude, longitude, include_cutlery, special_instructions,
            subtotal_fils, delivery_fee_fils, discount_fils, total_fils
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING id, status, created_at, updated_at
    `

	err = tx.QueryRowContext(ctx, query,
		o.UserID,
		o.BranchID,
		o.VoucherID,
		o.AddressID,
		o.AddressText,
		o.Latitude,
		o.Longitude,
		o.IncludeCutlery,
		o.SpecialInstructions,
		o.SubtotalFils,
		o.DeliveryFeeFils,
		o.DiscountFils,
		o.TotalFils,
	).Scan(
		&o.ID,
		&o.Status,
		&o.CreatedAt,
		&o.UpdatedAt,
	)

	if err != nil {
		return err
	}

	itemQuery := `
        INSERT INTO order_items (
            order_id, item_id, item_name, unit_price_fils, quantity, options, notes
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
    `

	for i := range o.Items {
		o.Items[i].OrderID = o.ID

		var optionsJSON []byte

		if o.Items[i].Options != nil {

			optionsJSON, err = json.Marshal(o.Items[i].Options)

			if err != nil {
				return err
			}
		}

		err = tx.QueryRowContext(ctx, itemQuery,
			o.ID,
			o.Items[i].ItemID,
			o.Items[i].ItemName,
			o.Items[i].UnitPriceFils,
			o.Items[i].Quantity,
			optionsJSON,
			o.Items[i].Notes,
		).Scan(&o.Items[i].ID)

		if err != nil {
			return err
		}
	}

	return tx.Commit()
}
