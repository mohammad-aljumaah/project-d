package store

import "database/sql"

type ConnectedAccount struct {
	UserID            int64  `json:"user_id"`
	Provider          string `json:"provider"`
	ProviderAccountID string `json:"provider_account_id"`
	AccessToken       string `json:"access_token"`
	RefreshToken      string `json:"refresh_token"`
	CreatedAt         string `json:"created_at"`
	UpdatedAt         string `json:"updated_at"`
}

type ConnectedAccountsStore struct {
	db *sql.DB
}
