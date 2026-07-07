package store

import (
	"context"
	"database/sql"
	"errors"
)

var (
	ErrNotFound  = errors.New("resource not found")
	ErrDuplicate = errors.New("resource already exists")
)

type Storage struct {
	Users interface {
		Create(context.Context, *User) error
	}
	ConnectedAccounts interface {
		Create(context.Context, *ConnectedAccount) error
	}
	Address interface {
		Create(context.Context, *Address) error
	}
	Companies interface {
		Create(context.Context, *Company) error
	}
	Branches interface {
		Create(context.Context, *Branch) error
	}
	Items interface {
		Create(context.Context, *Item) error
	}
	Vouchers interface {
		Create(context.Context, *Voucher) error
	}
	Orders interface {
		Create(context.Context, *Order) error
	}
}

func NewStorage(db *sql.DB) Storage {
	return Storage{
		Users:             &UsersStore{db},
		ConnectedAccounts: &ConnectedAccountsStore{db},
		Address:           &AddressesStore{db},
		Companies:         &CompaniesStore{db},
		Branches:          &BranchesStore{db},
		Items:             &ItemsStore{db},
		Vouchers:          &VouchersStore{db},
		Orders:            &OrdersStore{db},
	}
}
