package store

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type VoucherScope string

const (
	VoucherScopeGlobal  VoucherScope = "global"
	VoucherScopeCompany VoucherScope = "company"
	VoucherScopeBranch  VoucherScope = "branch"
)

type DiscountType string

const (
	DiscountTypePercent DiscountType = "percent"
	DiscountTypeFixed   DiscountType = "fixed"
)

type Voucher struct {
	ID             uuid.UUID    `json:"id"`
	Code           string       `json:"code"`
	Scope          VoucherScope `json:"scope"`
	CompanyID      *uuid.UUID   `json:"company_id,omitempty"`
	BranchIDs      []uuid.UUID  `json:"branch_ids,omitempty"`
	DiscountType   DiscountType `json:"discount_type"`
	DiscountValue  int          `json:"discount_value"`
	MinOrderFils   int          `json:"min_order_fils"`
	MaxUses        *int         `json:"max_uses,omitempty"`
	MaxUsesPerUser int          `json:"max_uses_per_user"`
	UsedCount      int          `json:"used_count"`
	StartsAt       time.Time    `json:"starts_at"`
	ExpiresAt      time.Time    `json:"expires_at"`
	IsActive       bool         `json:"is_active"`
	CreatedAt      time.Time    `json:"created_at"`
	UpdatedAt      time.Time    `json:"updated_at"`
}

// DiscountFils returns the discount in fils for a given subtotal.
func (v *Voucher) DiscountFils(subtotalFils int) int {
	switch v.DiscountType {
	case DiscountTypePercent:
		return subtotalFils * v.DiscountValue / 100
	case DiscountTypeFixed:
		if v.DiscountValue > subtotalFils {
			return subtotalFils
		}
		return v.DiscountValue
	}
	return 0
}

// Validate checks cross-field rules the database cannot enforce.
func (v *Voucher) Validate() error {
	if v.Scope == VoucherScopeBranch && len(v.BranchIDs) == 0 {
		return errors.New("branch-scoped voucher needs at least one branch")
	}

	if v.Scope != VoucherScopeBranch && len(v.BranchIDs) > 0 {
		return errors.New("branch_ids only allowed when scope is branch")
	}

	return nil
}

type VoucherBranch struct {
	VoucherID uuid.UUID `json:"voucher_id"`
	BranchID  uuid.UUID `json:"branch_id"`
}

type VoucherRedemption struct {
	ID        uuid.UUID `json:"id"`
	VoucherID uuid.UUID `json:"voucher_id"`
	UserID    uuid.UUID `json:"user_id"`
	OrderID   uuid.UUID `json:"order_id"`
	CreatedAt time.Time `json:"created_at"`
}

type VoucherValidationResult struct {
	Valid        bool       `json:"valid"`
	VoucherID    *uuid.UUID `json:"voucher_id,omitempty"`
	Code         string     `json:"code,omitempty"`
	DiscountFils int        `json:"discount_fils"`
	Message      string     `json:"message"`
}

func (s *VoucherStore) GetByCode(ctx context.Context, code string) (*Voucher, error) {
	code = strings.ToUpper(strings.TrimSpace(code))

	query := `
		SELECT id, code, scope, company_id, discount_type, discount_value,
		       min_order_fils, max_uses, max_uses_per_user, used_count,
		       starts_at, expires_at, is_active, created_at, updated_at
		FROM vouchers
		WHERE code = $1
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	v := &Voucher{}
	err := s.db.QueryRowContext(ctx, query, code).Scan(
		&v.ID,
		&v.Code,
		&v.Scope,
		&v.CompanyID,
		&v.DiscountType,
		&v.DiscountValue,
		&v.MinOrderFils,
		&v.MaxUses,
		&v.MaxUsesPerUser,
		&v.UsedCount,
		&v.StartsAt,
		&v.ExpiresAt,
		&v.IsActive,
		&v.CreatedAt,
		&v.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	return v, nil
}

func (s *VoucherStore) ValidateCode(ctx context.Context, userID uuid.UUID, code string, subtotalFils int, branchID uuid.UUID) (*VoucherValidationResult, error) {
	code = strings.ToUpper(strings.TrimSpace(code))

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	result, err := validateVoucherTx(ctx, tx, userID, code, subtotalFils, branchID)
	if err != nil {
		return nil, err
	}

	return result, tx.Commit()
}

func validateVoucherTx(ctx context.Context, tx *sql.Tx, userID uuid.UUID, code string, subtotalFils int, branchID uuid.UUID) (*VoucherValidationResult, error) {
	voucher := &Voucher{}

	query := `
		SELECT id, code, scope, company_id, discount_type, discount_value,
		       min_order_fils, max_uses, max_uses_per_user, used_count,
		       starts_at, expires_at, is_active, created_at, updated_at
		FROM vouchers
		WHERE code = $1
		FOR UPDATE
	`

	err := tx.QueryRowContext(ctx, query, code).Scan(
		&voucher.ID,
		&voucher.Code,
		&voucher.Scope,
		&voucher.CompanyID,
		&voucher.DiscountType,
		&voucher.DiscountValue,
		&voucher.MinOrderFils,
		&voucher.MaxUses,
		&voucher.MaxUsesPerUser,
		&voucher.UsedCount,
		&voucher.StartsAt,
		&voucher.ExpiresAt,
		&voucher.IsActive,
		&voucher.CreatedAt,
		&voucher.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &VoucherValidationResult{Valid: false, Message: "invalid code"}, nil
		}
		return nil, err
	}

	now := time.Now()

	if !voucher.IsActive {
		return &VoucherValidationResult{Valid: false, Message: "voucher is inactive"}, nil
	}

	if now.Before(voucher.StartsAt) {
		return &VoucherValidationResult{Valid: false, Message: "voucher is not active yet"}, nil
	}

	if now.After(voucher.ExpiresAt) {
		return &VoucherValidationResult{Valid: false, Message: "voucher has expired"}, nil
	}

	if subtotalFils < voucher.MinOrderFils {
		return &VoucherValidationResult{Valid: false, Message: "minimum order not met"}, nil
	}

	if voucher.MaxUses != nil && voucher.UsedCount >= *voucher.MaxUses {
		return &VoucherValidationResult{Valid: false, Message: "voucher usage limit reached"}, nil
	}

	var companyID uuid.UUID
	if err := tx.QueryRowContext(ctx, `SELECT company_id FROM branches WHERE id = $1`, branchID).Scan(&companyID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &VoucherValidationResult{Valid: false, Message: "restaurant not found"}, nil
		}
		return nil, err
	}

	switch voucher.Scope {
	case VoucherScopeCompany:
		if voucher.CompanyID == nil || *voucher.CompanyID != companyID {
			return &VoucherValidationResult{Valid: false, Message: "voucher does not apply to this restaurant"}, nil
		}
	case VoucherScopeBranch:
		var exists bool
		err := tx.QueryRowContext(ctx,
			`SELECT EXISTS (
				SELECT 1 FROM voucher_branches
				WHERE voucher_id = $1 AND branch_id = $2
			)`,
			voucher.ID,
			branchID,
		).Scan(&exists)
		if err != nil {
			return nil, err
		}
		if !exists {
			return &VoucherValidationResult{Valid: false, Message: "voucher does not apply to this branch"}, nil
		}
	}

	var userUseCount int
	err = tx.QueryRowContext(ctx,
		`SELECT COUNT(*) FROM voucher_redemptions WHERE voucher_id = $1 AND user_id = $2`,
		voucher.ID,
		userID,
	).Scan(&userUseCount)
	if err != nil {
		return nil, err
	}

	if userUseCount >= voucher.MaxUsesPerUser {
		return &VoucherValidationResult{Valid: false, Message: "voucher already used"}, nil
	}

	discount := voucher.DiscountFils(subtotalFils)

	return &VoucherValidationResult{
		Valid:        true,
		VoucherID:    &voucher.ID,
		Code:         voucher.Code,
		DiscountFils: discount,
		Message:      "voucher applied",
	}, nil
}

type VoucherStore struct {
	db *sql.DB
}

func (s *VoucherStore) Create(ctx context.Context, v *Voucher) error {
	if err := v.Validate(); err != nil {
		return err
	}

	v.Code = strings.ToUpper(strings.TrimSpace(v.Code))

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
		INSERT INTO vouchers (
			code, scope, company_id, discount_type, discount_value, min_order_fils,
			max_uses, max_uses_per_user, starts_at, expires_at, is_active
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
		RETURNING id, used_count, created_at, updated_at
	`

	err = tx.QueryRowContext(ctx, query,
		v.Code,
		v.Scope,
		v.CompanyID,
		v.DiscountType,
		v.DiscountValue,
		v.MinOrderFils,
		v.MaxUses,
		v.MaxUsesPerUser,
		v.StartsAt,
		v.ExpiresAt,
		v.IsActive,
	).Scan(
		&v.ID,
		&v.UsedCount,
		&v.CreatedAt,
		&v.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrConflict
		}
		return err
	}

	branchQuery := `
		INSERT INTO voucher_branches (voucher_id, branch_id)
		VALUES ($1, $2)
	`

	for _, branchID := range v.BranchIDs {
		_, err = tx.ExecContext(ctx, branchQuery, v.ID, branchID)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}
