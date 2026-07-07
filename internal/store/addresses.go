package store

import (
	"context"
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

func (s *AddressesStore) Create(ctx context.Context, address *Address) error {

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// If this address is the default address for the user, set all other addresses to not default
	if address.IsDefault {

		_, err = tx.ExecContext(ctx,
			`UPDATE addresses SET is_default = false WHERE user_id = $1 AND deleted_at IS NULL`,
			address.UserID,
		)

		if err != nil {
			return err
		}
	}

	query := `
    INSERT INTO addresses (user_id, label, latitude, longitude, governorate, area, block, street, building_number, floor, apartment, notes, is_default)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING id, created_at, updated_at
	`

	err = tx.QueryRowContext(ctx, query,
		address.UserID,
		address.Label,
		address.Latitude,
		address.Longitude,
		address.Governorate,
		address.Area,
		address.Block,
		address.Street,
		address.BuildingNumber,
		address.Floor,
		address.Apartment,
		address.Notes,
		address.IsDefault,
	).Scan(
		&address.ID,
		&address.CreatedAt,
		&address.UpdatedAt,
	)

	if err != nil {
		return err
	}

	return tx.Commit()
}
