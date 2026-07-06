package store

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
)

type Address struct {
	ID             uuid.UUID  `json:"id"`
	UserID         uuid.UUID  `json:"user_id"`
	Label          *string    `json:"label"`
	Latitude       *float64   `json:"latitude"`
	Longitude      *float64   `json:"longitude"`
	Governorate    string     `json:"governorate"`
	Area           string     `json:"area"`
	Block          string     `json:"block"`
	Street         string     `json:"street"`
	BuildingNumber string     `json:"building_number"`
	Floor          *string    `json:"floor"`
	Apartment      *string    `json:"apartment"`
	Notes          *string    `json:"notes"`
	IsDefault      bool       `json:"is_default"`
	DeletedAt      *time.Time `json:"-"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type AddressesStore struct {
	db *sql.DB
}
