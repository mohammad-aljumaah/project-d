package store

import "database/sql"

type Branch struct {
	ID                  int64    `json:"id"`
	CompanyID           int64    `json:"company_id"`
	LocationCoordinates string   `json:"location_coordinates"`
	BranchName          string   `json:"branch_name"`
	Governorate         string   `json:"governorate"`
	Area                string   `json:"area"`
	Block               string   `json:"block"`
	Street              string   `json:"street"`
	BuildingNumber      string   `json:"building_number"`
	PhoneNumbers        []string `json:"phone_numbers"`
	Email               string   `json:"email"`
	OpeningTime         string   `json:"opening_time"`
	ClosingTime         string   `json:"closing_time"`
	IsOpen              bool     `json:"is_open"`
	IsAcceptingOrders   bool     `json:"is_accepting_orders"`
	DeliveryTime        string   `json:"delivery_time"`
	MinOrderPrice       int64    `json:"min_order_price"`
	DeliveryFee         int64    `json:"delivery_fee"`
	PreOrder            bool     `json:"pre_order"`
	PaymentMethods      []string `json:"payment_methods"`
	CreatedAt           string   `json:"created_at"`
	UpdatedAt           string   `json:"updated_at"`
}

type BranchesStore struct {
	db *sql.DB
}
