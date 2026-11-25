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

type UserStatusKey string

const (
	UserStatusActive    UserStatusKey = "active"
	UserStatusSuspended UserStatusKey = "suspended"
	UserStatusDeleted   UserStatusKey = "deleted"
)

var (
	ErrDuplicateEmail       = errors.New("a user with that email already exists")
	ErrDuplicateUsername    = errors.New("a user with that username already exists")
	ErrDuplicatePhoneNumber = errors.New("a user with that phone number already exists")
)

type UserColumnKey string

const (
	UserColumnID    UserColumnKey = "users.id"
	UserColumnEmail UserColumnKey = "users.email"
)

type User struct {
	Id                    uuid.UUID     `json:"id"`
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
    INSERT INTO users (email, first_name, last_name, phone_number, password_hash)
    VALUES ($1, $2, $3, $4, $5)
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
	).Scan(
		&u.Id,
		&u.Status,
		&u.CreatedAt,
		&u.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			switch pqErr.Constraint {
			case "users_email_key":
				return ErrDuplicateEmail
			case "users_phone_number_key":
				return ErrDuplicatePhoneNumber
			case "users_username_key":
				return ErrDuplicateUsername
			}
		}
		return err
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

func (s *UserStore) UpdatePassword(ctx context.Context, u *User) error {
	query := `
        UPDATE users SET password_hash = $1, version = version + 1
        WHERE id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx, query, u.Password.hash, u.Id) // ← .hash read here, in-package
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

func (s *UserStore) MarkEmailVerified(ctx context.Context, userID uuid.UUID) error {
	return s.markVerified(ctx, userID, "email_verified_at")
}

func (s *UserStore) MarkPhoneVerified(ctx context.Context, userID uuid.UUID) error {
	return s.markVerified(ctx, userID, "phone_number_verified_at")
}

func (s *UserStore) markVerified(ctx context.Context, userID uuid.UUID, column string) error {
	// column is from a fixed internal set above — safe to interpolate
	query := `UPDATE users SET ` + column + ` = NOW(), version = version + 1
              WHERE id = $1 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx, query, userID)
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

func (s *UserStore) UpdateEmail(ctx context.Context, userID uuid.UUID, email string) error {
	query := `
        UPDATE users SET email = $1, email_verified_at = NULL, version = version + 1
        WHERE id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx, query, email, userID)
	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" && pqErr.Constraint == "users_email_key" {
			return ErrDuplicateEmail
		}
		return err
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return ErrNotFound
	}
	return nil
}

func (s *UserStore) UpdatePhone(ctx context.Context, userID uuid.UUID, phone string) error {
	query := `
        UPDATE users SET phone_number = $1, phone_number_verified_at = NULL, version = version + 1
        WHERE id = $2 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx, query, phone, userID)
	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" && pqErr.Constraint == "users_phone_number_key" {
			return ErrDuplicatePhoneNumber
		}
		return err
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return ErrNotFound
	}
	return nil
}

// ============================== Private Methods ==============================

func (s *UserStore) getBy(ctx context.Context, column UserColumnKey, value any) (*User, error) {
	query := `
    SELECT users.id, users.email, users.first_name, users.last_name,
           users.phone_number, users.password_hash,
           users.email_verified_at, users.phone_number_verified_at, users.status,
           roles.id, roles.name, roles.description, roles.level,
           users.created_at, users.updated_at, users.version
    FROM users
    JOIN roles ON users.role_id = roles.id
    WHERE ` + string(column) + ` = $1 AND deleted_at IS NULL;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	u := &User{}

	err := s.db.QueryRowContext(ctx, query, value).Scan(
		&u.Id,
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

	err := tx.QueryRowContext(ctx, query, u.FirstName, u.LastName, u.Id, u.Version).Scan(&u.Version)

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
