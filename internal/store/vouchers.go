package store

import "database/sql"

type Voucher struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Code     string `json:"code"`
	Discount int64  `json:"discount"`
	Status   string `json:"status"`
	StartAt  string `json:"start_at"`
	EndAt    string `json:"end_at"`

	CreatedAt string `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
}

type VouchersStore struct {
	db *sql.DB
}
