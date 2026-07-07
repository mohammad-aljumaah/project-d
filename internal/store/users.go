package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type UserStatus string

const (
	UserStatusActive  UserStatus = "active"
	UserStatusBlocked UserStatus = "blocked"
	UserStatusDeleted UserStatus = "deleted"
)

type User struct {
	ID                    uuid.UUID  `json:"id"`
	Email                 string     `json:"email"`
	FirstName             *string    `json:"first_name"`
	LastName              *string    `json:"last_name"`
	PhoneNumber           *string    `json:"phone_number"`
	PasswordHash          *string    `json:"-"`
	EmailVerifiedAt       *time.Time `json:"email_verified_at"`
	PhoneNumberVerifiedAt *time.Time `json:"phone_number_verified_at"`
	Status                UserStatus `json:"status"`
	DeletedAt             *time.Time `json:"-"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type UsersStore struct {
	db *sql.DB
}

func (s *UsersStore) Create(ctx context.Context, user *User) error {

	query := `
    INSERT INTO users (email, first_name, last_name, phone_number, password_hash)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, status, created_at, updated_at
	`

	err := s.db.QueryRowContext(ctx, query,
		user.Email,
		user.FirstName,
		user.LastName,
		user.PhoneNumber,
		user.PasswordHash,
	).Scan(
		&user.ID,
		&user.Status,
		&user.CreatedAt,
		&user.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrDuplicate
		}

		return err
	}

	return nil
}
