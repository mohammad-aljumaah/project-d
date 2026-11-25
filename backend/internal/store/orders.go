package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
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
	GroupName      string `json:"group_name"`
	Name           string `json:"name"`
	ExtraPriceFils int    `json:"extra_price_fils"`
}

type CreateOrderItemInput struct {
	ItemID   uuid.UUID `json:"item_id"`
	Quantity int       `json:"quantity"`
	Notes    *string   `json:"notes,omitempty"`
}

type CreateOrderInput struct {
	UserID              uuid.UUID
	BranchID            uuid.UUID
	AddressID           uuid.UUID
	VoucherCode         *string
	IncludeCutlery      bool
	SpecialInstructions *string
	Items               []CreateOrderItemInput
}

type OrderStore struct {
	db *sql.DB
}

func (s *OrderStore) Create(ctx context.Context, o *Order) error {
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

func (s *OrderStore) CreateFromCart(ctx context.Context, input CreateOrderInput) (*Order, error) {
	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	var isAcceptingOrders bool
	var deliveryFeeFils int
	var minOrderFils int

	err = tx.QueryRowContext(ctx,
		`SELECT is_accepting_orders, delivery_fee_fils, min_order_fils
		 FROM branches
		 WHERE id = $1`,
		input.BranchID,
	).Scan(&isAcceptingOrders, &deliveryFeeFils, &minOrderFils)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	if !isAcceptingOrders {
		return nil, errors.New("restaurant is not accepting orders")
	}

	var addressText string
	var latitude *float64
	var longitude *float64

	err = tx.QueryRowContext(ctx,
		`SELECT
			area || ', Block ' || block || ', St ' || street || ', Bldg ' || building_number,
			latitude,
			longitude
		 FROM addresses
		 WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
		input.AddressID,
		input.UserID,
	).Scan(&addressText, &latitude, &longitude)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	orderItems := []OrderItem{}
	subtotalFils := 0

	for _, inputItem := range input.Items {
		if inputItem.Quantity <= 0 {
			return nil, errors.New("item quantity must be greater than zero")
		}

		var itemName string
		var unitPriceFils int

		err = tx.QueryRowContext(ctx,
			`SELECT i.name, i.price_fils
			 FROM items i
			 JOIN menu_categories mc ON mc.id = i.category_id
			 WHERE i.id = $1
			   AND mc.branch_id = $2
			   AND i.deleted_at IS NULL
			   AND i.is_available = TRUE`,
			inputItem.ItemID,
			input.BranchID,
		).Scan(&itemName, &unitPriceFils)
		if err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return nil, ErrNotFound
			}
			return nil, err
		}

		itemID := inputItem.ItemID
		subtotalFils += unitPriceFils * inputItem.Quantity

		orderItems = append(orderItems, OrderItem{
			ItemID:        &itemID,
			ItemName:      itemName,
			UnitPriceFils: unitPriceFils,
			Quantity:      inputItem.Quantity,
			Notes:         inputItem.Notes,
		})
	}

	if subtotalFils < minOrderFils {
		return nil, errors.New("minimum order not met")
	}

	var voucherID *uuid.UUID
	discountFils := 0

	if input.VoucherCode != nil && *input.VoucherCode != "" {
		result, err := validateVoucherTx(ctx, tx, input.UserID, *input.VoucherCode, subtotalFils, input.BranchID)
		if err != nil {
			return nil, err
		}
		if !result.Valid {
			return nil, errors.New(result.Message)
		}

		voucherID = result.VoucherID
		discountFils = result.DiscountFils
	}

	totalFils := subtotalFils + deliveryFeeFils - discountFils

	order := &Order{
		UserID:              input.UserID,
		BranchID:            input.BranchID,
		VoucherID:           voucherID,
		AddressID:           &input.AddressID,
		AddressText:         addressText,
		Latitude:            latitude,
		Longitude:           longitude,
		IncludeCutlery:      input.IncludeCutlery,
		SpecialInstructions: input.SpecialInstructions,
		SubtotalFils:        subtotalFils,
		DeliveryFeeFils:     deliveryFeeFils,
		DiscountFils:        discountFils,
		TotalFils:           totalFils,
		Items:               orderItems,
	}

	orderQuery := `
		INSERT INTO orders (
			user_id, branch_id, voucher_id, address_id, address_text,
			latitude, longitude, include_cutlery, special_instructions,
			subtotal_fils, delivery_fee_fils, discount_fils, total_fils
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
		RETURNING id, status, created_at, updated_at
	`

	err = tx.QueryRowContext(ctx, orderQuery,
		order.UserID,
		order.BranchID,
		order.VoucherID,
		order.AddressID,
		order.AddressText,
		order.Latitude,
		order.Longitude,
		order.IncludeCutlery,
		order.SpecialInstructions,
		order.SubtotalFils,
		order.DeliveryFeeFils,
		order.DiscountFils,
		order.TotalFils,
	).Scan(
		&order.ID,
		&order.Status,
		&order.CreatedAt,
		&order.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}

	itemQuery := `
		INSERT INTO order_items (
			order_id, item_id, item_name, unit_price_fils, quantity, options, notes
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id
	`

	for i := range order.Items {
		order.Items[i].OrderID = order.ID

		err = tx.QueryRowContext(ctx, itemQuery,
			order.ID,
			order.Items[i].ItemID,
			order.Items[i].ItemName,
			order.Items[i].UnitPriceFils,
			order.Items[i].Quantity,
			nil,
			order.Items[i].Notes,
		).Scan(&order.Items[i].ID)
		if err != nil {
			return nil, err
		}
	}

	if voucherID != nil {
		_, err = tx.ExecContext(ctx,
			`INSERT INTO voucher_redemptions (voucher_id, user_id, order_id)
			 VALUES ($1, $2, $3)`,
			*voucherID,
			input.UserID,
			order.ID,
		)
		if err != nil {
			return nil, err
		}

		_, err = tx.ExecContext(ctx,
			`UPDATE vouchers SET used_count = used_count + 1 WHERE id = $1`,
			*voucherID,
		)
		if err != nil {
			return nil, err
		}
	}

	return order, tx.Commit()
}

func (s *OrderStore) GetByID(ctx context.Context, orderID, userID uuid.UUID) (*Order, error) {
	query := `
		SELECT id, user_id, branch_id, voucher_id, address_id, address_text,
		       latitude, longitude, status, include_cutlery, special_instructions,
		       subtotal_fils, delivery_fee_fils, discount_fils, total_fils,
		       cancelled_at, cancellation_reason, created_at, updated_at
		FROM orders
		WHERE id = $1 AND user_id = $2
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	order := &Order{}
	err := s.db.QueryRowContext(ctx, query, orderID, userID).Scan(
		&order.ID,
		&order.UserID,
		&order.BranchID,
		&order.VoucherID,
		&order.AddressID,
		&order.AddressText,
		&order.Latitude,
		&order.Longitude,
		&order.Status,
		&order.IncludeCutlery,
		&order.SpecialInstructions,
		&order.SubtotalFils,
		&order.DeliveryFeeFils,
		&order.DiscountFils,
		&order.TotalFils,
		&order.CancelledAt,
		&order.CancellationReason,
		&order.CreatedAt,
		&order.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	return order, nil
}

func (s *OrderStore) GetByUserID(ctx context.Context, userID uuid.UUID) ([]*Order, error) {
	query := `
		SELECT id, user_id, branch_id, voucher_id, address_id, address_text,
		       latitude, longitude, status, include_cutlery, special_instructions,
		       subtotal_fils, delivery_fee_fils, discount_fils, total_fils,
		       cancelled_at, cancellation_reason, created_at, updated_at
		FROM orders
		WHERE user_id = $1
		ORDER BY created_at DESC
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	rows, err := s.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := []*Order{}

	for rows.Next() {
		order := &Order{}
		if err := rows.Scan(
			&order.ID,
			&order.UserID,
			&order.BranchID,
			&order.VoucherID,
			&order.AddressID,
			&order.AddressText,
			&order.Latitude,
			&order.Longitude,
			&order.Status,
			&order.IncludeCutlery,
			&order.SpecialInstructions,
			&order.SubtotalFils,
			&order.DeliveryFeeFils,
			&order.DiscountFils,
			&order.TotalFils,
			&order.CancelledAt,
			&order.CancellationReason,
			&order.CreatedAt,
			&order.UpdatedAt,
		); err != nil {
			return nil, err
		}

		orders = append(orders, order)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return orders, nil
}
