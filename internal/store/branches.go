package store

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
	_ "github.com/lib/pq"
)

type Branch struct {
	ID                uuid.UUID `json:"id"`
	CompanyID         uuid.UUID `json:"company_id"`
	Name              string    `json:"name"`
	Latitude          *float64  `json:"latitude"`
	Longitude         *float64  `json:"longitude"`
	Governorate       string    `json:"governorate"`
	Area              string    `json:"area"`
	Block             *string   `json:"block"`
	Street            *string   `json:"street"`
	BuildingNumber    *string   `json:"building_number"`
	PhoneNumbers      []string  `json:"phone_numbers"`
	Email             *string   `json:"email"`
	IsAcceptingOrders bool      `json:"is_accepting_orders"`
	DeliveryTimeMin   *int      `json:"delivery_time_min"`
	DeliveryTimeMax   *int      `json:"delivery_time_max"`
	MinOrderFils      int       `json:"min_order_fils"`
	DeliveryFeeFils   int       `json:"delivery_fee_fils"`
	PreOrder          bool      `json:"pre_order"`
	PaymentMethods    []string  `json:"payment_methods"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

type BranchesStore struct {
	db *sql.DB
}
