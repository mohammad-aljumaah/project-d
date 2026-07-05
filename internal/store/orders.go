package store

import "database/sql"

type Order struct {
	ID                  int64    `json:"id"`
	UserID              int64    `json:"user_id"`
	BranchID            int64    `json:"branch_id"`
	VoucherID           int64    `json:"voucher_id"`
	AddressID           int64    `json:"address_id"`
	AddressCoordinates  string   `json:"address_coordinates"`
	Items               []string `json:"items"`
	OrderStatus         string   `json:"order_status"`
	IncludeCutlery      bool     `json:"include_cutlery"`
	SpecialInstructions string   `json:"special_instructions"`
	Subtotal            int64    `json:"subtotal"`
	DeliveryFee         int64    `json:"delivery_fee"`
	TotalAmount         int64    `json:"total_amount"`
	CreatedAt           string   `json:"created_at"`
}

type OrdersStore struct {
	db *sql.DB
}
