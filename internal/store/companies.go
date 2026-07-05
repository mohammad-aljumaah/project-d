package store

import (
	"database/sql"
)

type Company struct {
	ID          int64    `json:"id"`
	Name        string   `json:"name"`
	Description string   `json:"description"`
	LogoURL     string   `json:"logo_url"`
	LegalName   string   `json:"legal_name"`
	WebsiteURL  string   `json:"website_url"`
	SocialURL   []string `json:"social_media_url"`
	CreatedAt   string   `json:"created_at"`
	UpdatedAt   string   `json:"updated_at"`
}

type CompaniesStore struct {
	db *sql.DB
}
