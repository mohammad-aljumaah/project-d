package store

import (
	"context"
	"database/sql"
	"errors"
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

type AddressStore struct {
	db *sql.DB
}

func (s *AddressStore) Create(ctx context.Context, a *Address) error {

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// If this is the default a for the user, set all other addresses to not default
	if a.IsDefault {

		_, err = tx.ExecContext(ctx,
			`UPDATE addresses SET is_default = false WHERE user_id = $1 AND deleted_at IS NULL`,
			a.UserID,
		)

		if err != nil {
			return err
		}
	}

	query := `
    INSERT INTO addresses (user_id, label, latitude, longitude, governorate, area, block, street, building_number, floor, apartment, notes, is_default)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING id, is_default, created_at, updated_at
	`

	err = tx.QueryRowContext(ctx, query,
		a.UserID,
		a.Label,
		a.Latitude,
		a.Longitude,
		a.Governorate,
		a.Area,
		a.Block,
		a.Street,
		a.BuildingNumber,
		a.Floor,
		a.Apartment,
		a.Notes,
		a.IsDefault,
	).Scan(
		&a.ID,
		&a.IsDefault,
		&a.CreatedAt,
		&a.UpdatedAt,
	)

	if err != nil {
		return err
	}

	return tx.Commit()
}

// list all of a user's addresses, default first, then newest
func (s *AddressStore) GetByUserID(ctx context.Context, userID uuid.UUID) ([]*Address, error) {
	query := `
        SELECT id, user_id, label, latitude, longitude, governorate, area, block,
               street, building_number, floor, apartment, notes, is_default,
               created_at, updated_at
        FROM addresses
        WHERE user_id = $1 AND deleted_at IS NULL
        ORDER BY is_default DESC, created_at DESC;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	rows, err := s.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	addresses := []*Address{}
	for rows.Next() {
		a := &Address{}
		if err := rows.Scan(
			&a.ID, &a.UserID, &a.Label, &a.Latitude, &a.Longitude,
			&a.Governorate, &a.Area, &a.Block, &a.Street, &a.BuildingNumber,
			&a.Floor, &a.Apartment, &a.Notes, &a.IsDefault,
			&a.CreatedAt, &a.UpdatedAt,
		); err != nil {
			return nil, err
		}
		addresses = append(addresses, a)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return addresses, nil
}

// get one address, scoped to the owner (prevents reading someone else's)
func (s *AddressStore) GetByID(ctx context.Context, id, userID uuid.UUID) (*Address, error) {
	query := `
        SELECT id, user_id, label, latitude, longitude, governorate, area, block,
               street, building_number, floor, apartment, notes, is_default,
               created_at, updated_at
        FROM addresses
        WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	a := &Address{}
	err := s.db.QueryRowContext(ctx, query, id, userID).Scan(
		&a.ID, &a.UserID, &a.Label, &a.Latitude, &a.Longitude,
		&a.Governorate, &a.Area, &a.Block, &a.Street, &a.BuildingNumber,
		&a.Floor, &a.Apartment, &a.Notes, &a.IsDefault,
		&a.CreatedAt, &a.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return a, nil
}

func (s *AddressStore) Update(ctx context.Context, a *Address) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// if this is becoming the default, clear the others first
	if a.IsDefault {
		if _, err = tx.ExecContext(ctx,
			`UPDATE addresses SET is_default = false WHERE user_id = $1 AND id <> $2 AND deleted_at IS NULL`,
			a.UserID, a.ID,
		); err != nil {
			return err
		}
	}

	query := `
        UPDATE addresses SET
            label = $1, latitude = $2, longitude = $3, governorate = $4, area = $5,
            block = $6, street = $7, building_number = $8, floor = $9,
            apartment = $10, notes = $11, is_default = $12, updated_at = NOW()
        WHERE id = $13 AND user_id = $14 AND deleted_at IS NULL
        RETURNING updated_at;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	err = tx.QueryRowContext(ctx, query,
		a.Label, a.Latitude, a.Longitude, a.Governorate, a.Area,
		a.Block, a.Street, a.BuildingNumber, a.Floor,
		a.Apartment, a.Notes, a.IsDefault,
		a.ID, a.UserID,
	).Scan(&a.UpdatedAt)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrNotFound
		}
		return err
	}
	return tx.Commit()
}

// soft-delete
func (s *AddressStore) Delete(ctx context.Context, id, userID uuid.UUID) error {
	query := `
        UPDATE addresses SET deleted_at = NOW()
        WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx, query, id, userID)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return ErrNotFound
	}
	return nil
}

// set one address as default, unset the rest — atomic
func (s *AddressStore) SetDefault(ctx context.Context, id, userID uuid.UUID) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if _, err = tx.ExecContext(ctx,
		`UPDATE addresses SET is_default = false WHERE user_id = $1 AND deleted_at IS NULL`,
		userID,
	); err != nil {
		return err
	}

	res, err := tx.ExecContext(ctx,
		`UPDATE addresses SET is_default = true WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
		id, userID,
	)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return ErrNotFound
	}
	return tx.Commit()
}
