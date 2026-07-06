package store

import (
	"context"
	"database/sql"
	"time"

	"github.com/google/uuid"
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
	return nil
}
