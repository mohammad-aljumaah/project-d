package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type Provider string

const (
	ProviderGoogle Provider = "google"
	ProviderApple  Provider = "apple"
)

type ConnectedAccount struct {
	ID                uuid.UUID `json:"id"`
	UserID            uuid.UUID `json:"user_id"`
	Provider          Provider  `json:"provider"`
	ProviderAccountID string    `json:"provider_account_id"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

type ConnectedAccountsStore struct {
	db *sql.DB
}

func (s *ConnectedAccountsStore) Create(ctx context.Context, account *ConnectedAccount) error {

	query := `
    INSERT INTO connected_accounts (user_id, provider, provider_account_id)
    VALUES ($1, $2, $3)
    RETURNING id, created_at, updated_at
	`

	err := s.db.QueryRowContext(ctx, query,
		account.UserID,
		account.Provider,
		account.ProviderAccountID,
	).Scan(
		&account.ID,
		&account.CreatedAt,
		&account.UpdatedAt,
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
