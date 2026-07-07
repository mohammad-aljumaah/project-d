package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type Branch struct {
	ID                uuid.UUID     `json:"id"`
	CompanyID         uuid.UUID     `json:"company_id"`
	Name              string        `json:"name"`
	Latitude          *float64      `json:"latitude"`
	Longitude         *float64      `json:"longitude"`
	Governorate       string        `json:"governorate"`
	Area              string        `json:"area"`
	Block             *string       `json:"block"`
	Street            *string       `json:"street"`
	BuildingNumber    *string       `json:"building_number"`
	PhoneNumbers      []string      `json:"phone_numbers"`
	Email             *string       `json:"email"`
	IsAcceptingOrders bool          `json:"is_accepting_orders"`
	DeliveryTimeMin   *int          `json:"delivery_time_min"`
	DeliveryTimeMax   *int          `json:"delivery_time_max"`
	MinOrderFils      int           `json:"min_order_fils"`
	DeliveryFeeFils   int           `json:"delivery_fee_fils"`
	PreOrder          bool          `json:"pre_order"`
	PaymentMethods    []string      `json:"payment_methods"`
	Hours             []BranchHours `json:"hours,omitempty"`
	CreatedAt         time.Time     `json:"created_at"`
	UpdatedAt         time.Time     `json:"updated_at"`
}

type BranchHours struct {
	ID        uuid.UUID `json:"id"`
	BranchID  uuid.UUID `json:"branch_id"`
	DayOfWeek int       `json:"day_of_week"` // 0=Sunday .. 6=Saturday
	OpensAt   string    `json:"opens_at"`    // "11:00:00"
	ClosesAt  string    `json:"closes_at"`   // "23:00:00"
}

type BranchesStore struct {
	db *sql.DB
}

func (s *BranchesStore) Create(ctx context.Context, b *Branch) error {

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
    	INSERT INTO branches (
           company_id, name, latitude, longitude, governorate, area, block, street, building_number, phone_numbers, email,
           delivery_time_min, delivery_time_max, min_order_fils, delivery_fee_fils, pre_order, payment_methods               
    	)
    	VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    	RETURNING id, is_accepting_orders, created_at, updated_at
	`

	err = tx.QueryRowContext(ctx, query,
		b.CompanyID,
		b.Name,
		b.Latitude,
		b.Longitude,
		b.Governorate,
		b.Area,
		b.Block,
		b.Street,
		b.BuildingNumber,
		pq.Array(b.PhoneNumbers),
		b.Email,
		b.DeliveryTimeMin,
		b.DeliveryTimeMax,
		b.MinOrderFils,
		b.DeliveryFeeFils,
		b.PreOrder,
		pq.Array(b.PaymentMethods),
	).Scan(
		&b.ID,
		&b.IsAcceptingOrders,
		&b.CreatedAt,
		&b.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrDuplicate
		}
		return err
	}

	hoursQuery := `
		INSERT INTO branch_hours (branch_id, day_of_week, opens_at, closes_at)
		VALUES ($1, $2, $3, $4)
		RETURNING id
	`

	for i := range b.Hours {

		b.Hours[i].BranchID = b.ID

		err = tx.QueryRowContext(ctx, hoursQuery,
			b.ID, b.Hours[i].DayOfWeek, b.Hours[i].OpensAt, b.Hours[i].ClosesAt,
		).Scan(&b.Hours[i].ID)

		if err != nil {
			return err
		}
	}

	return tx.Commit()
}
