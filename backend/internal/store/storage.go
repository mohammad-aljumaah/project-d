package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
)

var (
	ErrNotFound = errors.New("resource not found")
	ErrConflict = errors.New("resource already exists")
)

const (
	QueryTimeoutDuration = 5 * time.Second
)

type Storage struct {
	Users interface {
		Create(context.Context, *User) error
		GetByID(context.Context, uuid.UUID) (*User, error)
		GetByEmail(context.Context, string) (*User, error)
		Update(context.Context, *User) error
		Delete(context.Context, uuid.UUID) error
		UpdatePassword(context.Context, *User) error
		MarkEmailVerified(context.Context, uuid.UUID) error
		MarkPhoneVerified(context.Context, uuid.UUID) error
		UpdateEmail(context.Context, uuid.UUID, string) error
		UpdatePhone(context.Context, uuid.UUID, string) error
	}
	Roles interface {
		GetByName(context.Context, string) (*Role, error)
	}
	VerificationCodes interface {
		Create(context.Context, *VerificationCode) error
		GetValid(context.Context, uuid.UUID, VerificationTarget) (*VerificationCode, error)
		Consume(context.Context, uuid.UUID) error
	}
	RefreshTokens interface {
		Create(context.Context, *RefreshToken) error
		GetValidByHash(context.Context, []byte) (*RefreshToken, error)
		GetByUserID(context.Context, uuid.UUID) ([]*RefreshToken, error)
		Revoke(context.Context, uuid.UUID) error
		RevokeAllForUser(context.Context, uuid.UUID) error
	}
	ConnectedAccounts interface {
		Create(context.Context, *ConnectedAccount) error
	}
	Address interface {
		Create(context.Context, *Address) error
		GetByUserID(context.Context, uuid.UUID) ([]*Address, error)
		GetByID(context.Context, uuid.UUID, uuid.UUID) (*Address, error)
		Update(context.Context, *Address) error
		Delete(context.Context, uuid.UUID, uuid.UUID) error
		SetDefault(context.Context, uuid.UUID, uuid.UUID) error
	}
	Companies interface {
		Create(context.Context, *Company) error
	}
	Branches interface {
		Create(context.Context, *Branch) error
		ListRestaurants(context.Context) ([]*RestaurantListItem, error)
		GetRestaurantDetail(context.Context, uuid.UUID) (*RestaurantDetail, error)
	}
	Items interface {
		Create(context.Context, *Item) error
		GetMenu(context.Context, uuid.UUID) ([]*MenuCategory, error)
	}
	Vouchers interface {
		Create(context.Context, *Voucher) error
		GetByCode(context.Context, string) (*Voucher, error)
		ValidateCode(context.Context, uuid.UUID, string, int, uuid.UUID) (*VoucherValidationResult, error)
	}
	Orders interface {
		Create(context.Context, *Order) error
		CreateFromCart(context.Context, CreateOrderInput) (*Order, error)
		GetByUserID(context.Context, uuid.UUID) ([]*Order, error)
		GetByID(context.Context, uuid.UUID, uuid.UUID) (*Order, error)
	}
}

func NewStorage(db *sql.DB) Storage {
	return Storage{
		Users:             &UserStore{db},
		Roles:             &RoleStore{db},
		VerificationCodes: &VerificationCodeStore{db},
		RefreshTokens:     &RefreshTokenStore{db},
		ConnectedAccounts: &ConnectedAccountStore{db},
		Address:           &AddressStore{db},
		Companies:         &CompanyStore{db},
		Branches:          &BranchStore{db},
		Items:             &ItemStore{db},
		Vouchers:          &VoucherStore{db},
		Orders:            &OrderStore{db},
	}
}

func withTx(db *sql.DB, ctx context.Context, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}

	if err := fn(tx); err != nil {
		_ = tx.Rollback()
		return err
	}

	return tx.Commit()
}
