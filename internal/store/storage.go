package store

import (
	"context"
	"database/sql"
	"errors"
)

var (
	ErrNotFound = errors.New("rescues not found")
)

type Storage struct {
	Users interface {
		Create(context.Context, *User) error
	}
	ConnectedAccounts interface{}
	Companies         interface{}
	Branches          interface{}
	Orders            interface{}
}

func NewStorage(db *sql.DB) Storage {
	return Storage{
		Users:             &UsersStore{db},
		ConnectedAccounts: &ConnectedAccountsStore{db},
		Companies:         &CompaniesStore{db},
		Branches:          &BranchesStore{db},
		Orders:            &OrdersStore{db},
	}
}
