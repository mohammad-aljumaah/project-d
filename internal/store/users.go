package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"golang.org/x/crypto/bcrypt"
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
	Password              Password   `json:"-"`
	EmailVerifiedAt       *time.Time `json:"email_verified_at"`
	PhoneNumberVerifiedAt *time.Time `json:"phone_number_verified_at"`
	Status                UserStatus `json:"status"`
	DeletedAt             *time.Time `json:"-"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
	Version               int        `json:"version"`
}

type Password struct {
	plan *string
	hash []byte
}

func (p *Password) Set(plan string) error {
	hash, err := bcrypt.GenerateFromPassword([]byte(plan), bcrypt.DefaultCost)

	if err != nil {
		return err
	}

	p.plan = &plan
	p.hash = hash

	return nil
}

type UserStore struct {
	db *sql.DB
}

func (s *UserStore) Create(ctx context.Context, u *User) error {

	query := `
    INSERT INTO users (email, first_name, last_name, phone_number, password_hash)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, status, created_at, updated_at
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	err := s.db.QueryRowContext(ctx, query,
		u.Email,
		u.FirstName,
		u.LastName,
		u.PhoneNumber,
		u.Password.hash,
	).Scan(
		&u.ID,
		&u.Status,
		&u.CreatedAt,
		&u.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrConflict
		}

		return err
	}

	return nil
}

func (s *UserStore) GetByID(ctx context.Context, userID uuid.UUID) (*User, error) {

	query := `
		SELECT id, email, first_name, last_name, phone_number, email_verified_at, 
		       phone_number_verified_at, status, created_at, updated_at, version
		FROM users WHERE id = $1 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	u := &User{}

	err := s.db.QueryRowContext(ctx, query, userID).Scan(
		&u.ID,
		&u.Email,
		&u.FirstName,
		&u.LastName,
		&u.PhoneNumber,
		&u.EmailVerifiedAt,
		&u.PhoneNumberVerifiedAt,
		&u.Status,
		&u.CreatedAt,
		&u.UpdatedAt,
		&u.Version,
	)

	if err != nil {
		switch {
		case errors.Is(err, sql.ErrNoRows):
			return nil, ErrNotFound
		default:
			return nil, err
		}
	}

	return u, nil
}

func (s *UserStore) Update(ctx context.Context, u *User) error {

	query := `
		UPDATE users SET first_name = $1, last_name = $2, version = version + 1
		WHERE id = $3 AND version = $4 AND deleted_at IS NULL
		RETURNING version;
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	err := s.db.QueryRowContext(ctx, query, u.FirstName, u.LastName, u.ID, u.Version).Scan(&u.Version)

	if err != nil {
		switch {
		case errors.Is(err, sql.ErrNoRows):
			return ErrNotFound
		default:
			return err
		}
	}

	return nil
}

func (s *UserStore) Delete(ctx context.Context, userID uuid.UUID) error {

	query := `
		UPDATE users SET deleted_at = NOW(), status = $1, version = version + 1
		WHERE id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx, query, UserStatusDeleted, userID)
	if err != nil {
		return err
	}

	rowsAffected, err := res.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return ErrNotFound
	}

	return nil
}
