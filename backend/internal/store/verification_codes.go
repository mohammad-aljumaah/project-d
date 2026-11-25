package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
)

type VerificationTarget string

const (
	VerificationTargetEmail VerificationTarget = "email"
	VerificationTargetPhone VerificationTarget = "phone"
)

type VerificationCode struct {
	ID         uuid.UUID
	UserID     uuid.UUID
	Target     VerificationTarget
	CodeHash   []byte
	ExpiresAt  time.Time
	ConsumedAt *time.Time
	CreatedAt  time.Time
}

type VerificationCodeStore struct {
	db *sql.DB
}

// Create a new code, first invalidating any outstanding ones for this target
func (s *VerificationCodeStore) Create(ctx context.Context, vc *VerificationCode) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// consume any existing unconsumed codes for this user+target (only latest is valid)
	if _, err = tx.ExecContext(ctx,
		`UPDATE verification_codes SET consumed_at = NOW()
         WHERE user_id = $1 AND target = $2 AND consumed_at IS NULL`,
		vc.UserID, vc.Target,
	); err != nil {
		return err
	}

	query := `
        INSERT INTO verification_codes (user_id, target, code_hash, expires_at)
        VALUES ($1, $2, $3, $4)
        RETURNING id, created_at;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	if err = tx.QueryRowContext(ctx, query,
		vc.UserID, vc.Target, vc.CodeHash, vc.ExpiresAt,
	).Scan(&vc.ID, &vc.CreatedAt); err != nil {
		return err
	}

	return tx.Commit()
}

// GetValid returns the latest unconsumed, unexpired code for a user+target
func (s *VerificationCodeStore) GetValid(ctx context.Context, userID uuid.UUID, target VerificationTarget) (*VerificationCode, error) {
	query := `
        SELECT id, user_id, target, code_hash, expires_at, consumed_at, created_at
        FROM verification_codes
        WHERE user_id = $1 AND target = $2
          AND consumed_at IS NULL AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	vc := &VerificationCode{}
	err := s.db.QueryRowContext(ctx, query, userID, target).Scan(
		&vc.ID, &vc.UserID, &vc.Target, &vc.CodeHash,
		&vc.ExpiresAt, &vc.ConsumedAt, &vc.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return vc, nil
}

func (s *VerificationCodeStore) Consume(ctx context.Context, id uuid.UUID) error {
	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	res, err := s.db.ExecContext(ctx,
		`UPDATE verification_codes SET consumed_at = NOW() WHERE id = $1 AND consumed_at IS NULL`,
		id,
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
	return nil
}
