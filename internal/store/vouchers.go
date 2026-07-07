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
	CompanyID      *uuid.UUID   `json:"company_id,omitempty"` // nil = global
	BranchIDs      []uuid.UUID  `json:"branch_ids,omitempty"` // used when scope = branch
	DiscountType   DiscountType `json:"discount_type"`
	DiscountValue  int          `json:"discount_value"` // percent or fils
	MinOrderFils   int          `json:"min_order_fils"`
	MaxUses        *int         `json:"max_uses,omitempty"` // nil = unlimited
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
			return subtotalFils // never discount below zero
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

type VouchersStore struct {
	db *sql.DB
}

func (s *VouchersStore) Create(ctx context.Context, v *Voucher) error {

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
            code, scope, company_id, discount_type, discount_value, min_order_fils, max_uses, max_uses_per_user, starts_at, expires_at, is_active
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
			return ErrDuplicate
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
