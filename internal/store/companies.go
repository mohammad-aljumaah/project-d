package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type CompanyStatus string

const (
	CompanyStatusPending   CompanyStatus = "pending"
	CompanyStatusApproved  CompanyStatus = "approved"
	CompanyStatusRejected  CompanyStatus = "rejected"
	CompanyStatusSuspended CompanyStatus = "suspended"
)

type Company struct {
	ID              uuid.UUID         `json:"id"`
	Name            string            `json:"name"`
	LegalName       string            `json:"legal_name"`
	Description     *string           `json:"description"`
	LogoURL         *string           `json:"logo_url"`
	WebsiteURL      *string           `json:"website_url"`
	SocialURLs      map[string]string `json:"social_urls"`
	ContactEmail    string            `json:"contact_email"`
	ContactPhone    string            `json:"contact_phone"`
	Status          CompanyStatus     `json:"status"`
	RejectionReason *string           `json:"rejection_reason,omitempty"`
	ReviewedAt      *time.Time        `json:"reviewed_at,omitempty"`
	CreatedAt       time.Time         `json:"created_at"`
	UpdatedAt       time.Time         `json:"updated_at"`
}

type Cuisine struct {
	ID   uuid.UUID `json:"id"`
	Name string    `json:"name"`
}

type CompanyCuisine struct {
	CompanyID uuid.UUID `json:"company_id"`
	CuisineID uuid.UUID `json:"cuisine_id"`
}

type CompaniesStore struct {
	db *sql.DB
}

func (s *CompaniesStore) Create(ctx context.Context, company *Company) error {

	var socialJSON []byte
	if company.SocialURLs != nil {

		var err error
		socialJSON, err = json.Marshal(company.SocialURLs)

		if err != nil {
			return err
		}

	}

	query := `
    INSERT INTO companies (name, legal_name, description, logo_url, website_url, social_urls, contact_email, contact_phone)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING id, status, created_at, updated_at
    `

	err := s.db.QueryRowContext(ctx, query,
		company.Name,
		company.LegalName,
		company.Description,
		company.LogoURL,
		company.WebsiteURL,
		socialJSON,
		company.ContactEmail,
		company.ContactPhone,
	).Scan(
		&company.ID,
		&company.Status,
		&company.CreatedAt,
		&company.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrDuplicate
		}

		return err
	}

	return nil
}
