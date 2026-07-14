package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

type UserStatusKey string

const (
	UserStatusActive    UserStatusKey = "active"
	UserStatusSuspended UserStatusKey = "suspended"
	UserStatusDeleted   UserStatusKey = "deleted"
)

var (
	ErrDuplicateEmail    = errors.New("a user with that email already exists")
	ErrDuplicateUsername = errors.New("a user with that username already exists")
)

type UserColumnKey string

const (
	UserColumnID    UserColumnKey = "users.id"
	UserColumnEmail UserColumnKey = "users.email"
)

type User struct {
	ID                    uuid.UUID     `json:"id"`
	Email                 string        `json:"email"`
	FirstName             *string       `json:"first_name"`
	LastName              *string       `json:"last_name"`
	PhoneNumber           *string       `json:"phone_number"`
	Password              password      `json:"-"`
	EmailVerifiedAt       *time.Time    `json:"email_verified_at"`
	PhoneNumberVerifiedAt *time.Time    `json:"phone_number_verified_at"`
	Status                UserStatusKey `json:"status"`
	RoleID                int64         `json:"role_id"`
	Role                  Role          `json:"role"`
	DeletedAt             *time.Time    `json:"-"`
	CreatedAt             time.Time     `json:"created_at"`
	UpdatedAt             time.Time     `json:"updated_at"`
	Version               int           `json:"version"`
}

type password struct {
	plan *string
	hash []byte
}

func (p *password) Set(plan string) error {
	hash, err := bcrypt.GenerateFromPassword([]byte(plan), bcrypt.DefaultCost)

	if err != nil {
		return err
	}

	p.plan = &plan
	p.hash = hash

	return nil
}

func (p *password) Compare(text string) error {
	return bcrypt.CompareHashAndPassword(p.hash, []byte(text))
}

type UserStore struct {
	db *sql.DB
}

func (s *UserStore) Create(ctx context.Context, u *User) error {

	query := `
    INSERT INTO users (email, first_name, last_name, phone_number, password_hash, role_id)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, status, created_at, updated_at
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	role := u.Role.Name
	if role == "" {
		role = "user"
	}

	err := s.db.QueryRowContext(ctx, query,
		u.Email,
		u.FirstName,
		u.LastName,
		u.PhoneNumber,
		u.Password.hash,
		role,
	).Scan(
		&u.ID,
		&u.Status,
		&u.CreatedAt,
		&u.UpdatedAt,
	)

	if err != nil {
		switch {
		case err.Error() == `pq: duplicate key value violates unique constraint "users_email_key"`:
			return ErrDuplicateEmail
		case err.Error() == `pq: duplicate key value violates unique constraint "users_username_key"`:
			return ErrDuplicateUsername
		default:
			return err
		}
	}

	return nil
}

func (s *UserStore) GetByID(ctx context.Context, userID uuid.UUID) (*User, error) {
	user, err := s.getBy(ctx, UserColumnID, userID)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (s *UserStore) GetByEmail(ctx context.Context, email string) (*User, error) {
	user, err := s.getBy(ctx, UserColumnEmail, email)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (s *UserStore) Update(ctx context.Context, u *User) error {
	return withTx(s.db, ctx, func(tx *sql.Tx) error {

		if err := s.update(ctx, tx, u); err != nil {
			return err
		}

		return nil
	})

}

func (s *UserStore) Delete(ctx context.Context, userID uuid.UUID) error {
	return withTx(s.db, ctx, func(tx *sql.Tx) error {

		if err := s.delete(ctx, tx, userID); err != nil {
			return err
		}

		// Soft delete user addresses & connected accounts

		return nil
	})
}

// ============================== Private Methods ==============================

func (s *UserStore) getBy(ctx context.Context, column UserColumnKey, value any) (*User, error) {
	query := `
		SELECT users.id, email, first_name, last_name, phone_number, password_hash, email_verified_at, 
		       phone_number_verified_at, status, roles.*, created_at, updated_at, version
		FROM users
		JOIN roles ON (users.role_id = roles.id)
		WHERE ` + string(column) + ` = $1 AND deleted_at IS NULL;
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	u := &User{}

	err := s.db.QueryRowContext(ctx, query, value).Scan(
		&u.ID,
		&u.Email,
		&u.FirstName,
		&u.LastName,
		&u.PhoneNumber,
		&u.Password.hash,
		&u.EmailVerifiedAt,
		&u.PhoneNumberVerifiedAt,
		&u.Status,
		&u.Role.ID,
		&u.Role.Name,
		&u.Role.Description,
		&u.Role.Level,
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

func (s *UserStore) update(ctx context.Context, tx *sql.Tx, u *User) error {

	query := `
		UPDATE users SET first_name = $1, last_name = $2, version = version + 1
		WHERE id = $3 AND version = $4 AND deleted_at IS NULL
		RETURNING version;
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	err := tx.QueryRowContext(ctx, query, u.FirstName, u.LastName, u.ID, u.Version).Scan(&u.Version)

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

func (s *UserStore) delete(ctx context.Context, tx *sql.Tx, userID uuid.UUID) error {

	query := `
		UPDATE users SET deleted_at = NOW(), status = $1, version = version + 1
		WHERE id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := tx.ExecContext(ctx, query, UserStatusDeleted, userID)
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
