package store

import (
	"context"
	"database/sql"
	"time"

	"github.com/google/uuid"
)

type ItemType string

const (
	ItemTypeFood    ItemType = "food"
	ItemTypeDrink   ItemType = "drink"
	ItemTypeDessert ItemType = "dessert"
	ItemTypeSide    ItemType = "side"
)

type SpiceLevel string

const (
	SpiceLevelNone   SpiceLevel = "none"
	SpiceLevelMild   SpiceLevel = "mild"
	SpiceLevelMedium SpiceLevel = "medium"
	SpiceLevelHot    SpiceLevel = "hot"
)

type MenuCategory struct {
	ID        uuid.UUID `json:"id"`
	BranchID  uuid.UUID `json:"branch_id"`
	Name      string    `json:"name"`
	SortOrder int       `json:"sort_order"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Item struct {
	ID                     uuid.UUID  `json:"id"`
	CategoryID             uuid.UUID  `json:"category_id"`
	Name                   string     `json:"name"`
	Description            *string    `json:"description"`
	ImageURL               *string    `json:"image_url"`
	PriceFils              int        `json:"price_fils"`
	StrikethroughPriceFils *int       `json:"strikethrough_price_fils,omitempty"`
	ItemType               ItemType   `json:"item_type"`
	SpiceLevel             SpiceLevel `json:"spice_level"`
	Calories               *int       `json:"calories"`
	PrepTimeMinutes        *int       `json:"prep_time_minutes,omitempty"`
	IsAvailable            bool       `json:"is_available"`
	DeletedAt              *time.Time `json:"-"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type ItemOption struct {
	ID             uuid.UUID `json:"id"`
	ItemID         uuid.UUID `json:"item_id"`
	GroupName      string    `json:"group_name"`
	Name           string    `json:"name"`
	ExtraPriceFils int       `json:"extra_price_fils"`
	IsRequired     bool      `json:"is_required"`
	IsAvailable    bool      `json:"is_available"`
}

type ItemsStore struct {
	db *sql.DB
}

func (s *ItemsStore) Create(ctx context.Context, item *Item) error {

	query := `
        INSERT INTO items (
            category_id, name, description, image_url, price_fils,
            strikethrough_price_fils, item_type, spice_level,
            calories, prep_time_minutes, is_available
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id, created_at, updated_at
    `

	err := s.db.QueryRowContext(ctx, query,
		item.CategoryID,
		item.Name,
		item.Description,
		item.ImageURL,
		item.PriceFils,
		item.StrikethroughPriceFils,
		item.ItemType,
		item.SpiceLevel,
		item.Calories,
		item.PrepTimeMinutes,
		item.IsAvailable,
	).Scan(
		&item.ID,
		&item.CreatedAt,
		&item.UpdatedAt,
	)
	if err != nil {
		return err
	}

	return nil
}
