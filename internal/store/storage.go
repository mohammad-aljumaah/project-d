package store

import "database/sql"

type Storage struct {
	Users interface{}
}

type UsersStore struct {
	db *sql.DB
}

func NewStorage(db *sql.DB) Storage {
	return Storage{
		Users: &UsersStore{db},
	}
}
