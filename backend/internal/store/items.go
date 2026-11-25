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
	Items     []Item    `json:"items,omitempty"`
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

type ItemStore struct {
	db *sql.DB
}

func (s *ItemStore) Create(ctx context.Context, item *Item) error {
	query := `
		INSERT INTO items (
			category_id, name, description, image_url, price_fils,
			strikethrough_price_fils, item_type, spice_level,
			calories, prep_time_minutes, is_available
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
		RETURNING id, created_at, updated_at
	`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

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

func (s *ItemStore) GetMenu(ctx context.Context, branchID uuid.UUID) ([]*MenuCategory, error) {
	query := `
		SELECT
			mc.id, mc.branch_id, mc.name, mc.sort_order, mc.created_at, mc.updated_at,
			i.id, i.category_id, i.name, i.description, i.image_url, i.price_fils,
			i.strikethrough_price_fils, i.item_type, i.spice_level, i.calories,
			i.prep_time_minutes, i.is_available, i.created_at, i.updated_at
		FROM menu_categories mc
		LEFT JOIN items i ON i.category_id = mc.id
			AND i.deleted_at IS NULL
			AND i.is_available = TRUE
		WHERE mc.branch_id = $1
		ORDER BY mc.sort_order ASC, mc.name ASC, i.name ASC;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	rows, err := s.db.QueryContext(ctx, query, branchID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	categories := []*MenuCategory{}
	byID := map[uuid.UUID]*MenuCategory{}

	for rows.Next() {
		category := &MenuCategory{}
		item := Item{}

		var itemID *uuid.UUID
		var itemCategoryID *uuid.UUID
		var itemName *string
		var itemDescription *string
		var itemImageURL *string
		var itemPriceFils *int
		var itemStrikethroughPriceFils *int
		var itemType *ItemType
		var spiceLevel *SpiceLevel
		var calories *int
		var prepTimeMinutes *int
		var itemIsAvailable *bool
		var itemCreatedAt *time.Time
		var itemUpdatedAt *time.Time

		if err := rows.Scan(
			&category.ID,
			&category.BranchID,
			&category.Name,
			&category.SortOrder,
			&category.CreatedAt,
			&category.UpdatedAt,
			&itemID,
			&itemCategoryID,
			&itemName,
			&itemDescription,
			&itemImageURL,
			&itemPriceFils,
			&itemStrikethroughPriceFils,
			&itemType,
			&spiceLevel,
			&calories,
			&prepTimeMinutes,
			&itemIsAvailable,
			&itemCreatedAt,
			&itemUpdatedAt,
		); err != nil {
			return nil, err
		}

		existing, ok := byID[category.ID]
		if !ok {
			category.Items = []Item{}
			byID[category.ID] = category
			categories = append(categories, category)
			existing = category
		}

		if itemID != nil {
			item.ID = *itemID
			item.CategoryID = *itemCategoryID
			item.Name = *itemName
			item.Description = itemDescription
			item.ImageURL = itemImageURL
			item.PriceFils = *itemPriceFils
			item.StrikethroughPriceFils = itemStrikethroughPriceFils
			item.ItemType = *itemType
			item.SpiceLevel = *spiceLevel
			item.Calories = calories
			item.PrepTimeMinutes = prepTimeMinutes
			item.IsAvailable = *itemIsAvailable
			item.CreatedAt = *itemCreatedAt
			item.UpdatedAt = *itemUpdatedAt

			existing.Items = append(existing.Items, item)
		}
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return categories, nil
}
