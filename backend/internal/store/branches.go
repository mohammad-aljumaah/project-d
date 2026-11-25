package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
)

type PaymentMethod string

const (
	PaymentMethodCash       PaymentMethod = "cash"
	PaymentMethodKnet       PaymentMethod = "knet"
	PaymentMethodVisa       PaymentMethod = "visa"
	PaymentMethodMastercard PaymentMethod = "mastercard"
	PaymentMethodAmex       PaymentMethod = "amex"
	PaymentMethodApplePay   PaymentMethod = "apple_pay"
	PaymentMethodGooglePay  PaymentMethod = "google_pay"
	PaymentMethodSamsungPay PaymentMethod = "samsung_pay"
	PaymentMethodPaypal     PaymentMethod = "paypal"
)

type Branch struct {
	ID                uuid.UUID      `json:"id"`
	CompanyID         uuid.UUID      `json:"company_id"`
	Name              string         `json:"name"`
	Latitude          *float64       `json:"latitude"`
	Longitude         *float64       `json:"longitude"`
	Governorate       string         `json:"governorate"`
	Area              string         `json:"area"`
	Block             *string        `json:"block"`
	Street            *string        `json:"street"`
	BuildingNumber    *string        `json:"building_number"`
	PhoneNumbers      []string       `json:"phone_numbers"`
	Email             *string        `json:"email"`
	IsAcceptingOrders bool           `json:"is_accepting_orders"`
	DeliveryTimeMin   *int           `json:"delivery_time_min"`
	DeliveryTimeMax   *int           `json:"delivery_time_max"`
	MinOrderFils      int            `json:"min_order_fils"`
	DeliveryFeeFils   int            `json:"delivery_fee_fils"`
	PreOrder          bool           `json:"pre_order"`
	PaymentMethods    PaymentMethods `json:"payment_methods"`
	Hours             []BranchHours  `json:"hours,omitempty"`
	CreatedAt         time.Time      `json:"created_at"`
	UpdatedAt         time.Time      `json:"updated_at"`
}

type BranchHours struct {
	ID        uuid.UUID `json:"id"`
	BranchID  uuid.UUID `json:"branch_id"`
	DayOfWeek int       `json:"day_of_week"` // 0=Sunday .. 6=Saturday
	OpensAt   string    `json:"opens_at"`    // "11:00:00"
	ClosesAt  string    `json:"closes_at"`   // "23:00:00"
}

type RestaurantListItem struct {
	CompanyID         uuid.UUID `json:"company_id"`
	CompanyName       string    `json:"company_name"`
	LogoURL           *string   `json:"logo_url"`
	BranchID          uuid.UUID `json:"branch_id"`
	BranchName        string    `json:"branch_name"`
	Governorate       string    `json:"governorate"`
	Area              string    `json:"area"`
	IsAcceptingOrders bool      `json:"is_accepting_orders"`
	DeliveryTimeMin   *int      `json:"delivery_time_min"`
	DeliveryTimeMax   *int      `json:"delivery_time_max"`
	DeliveryFeeFils   int       `json:"delivery_fee_fils"`
	MinOrderFils      int       `json:"min_order_fils"`
}

type RestaurantDetail struct {
	CompanyID         uuid.UUID      `json:"company_id"`
	CompanyName       string         `json:"company_name"`
	Description       *string        `json:"description"`
	LogoURL           *string        `json:"logo_url"`
	BranchID          uuid.UUID      `json:"branch_id"`
	BranchName        string         `json:"branch_name"`
	Governorate       string         `json:"governorate"`
	Area              string         `json:"area"`
	IsAcceptingOrders bool           `json:"is_accepting_orders"`
	DeliveryTimeMin   *int           `json:"delivery_time_min"`
	DeliveryTimeMax   *int           `json:"delivery_time_max"`
	DeliveryFeeFils   int            `json:"delivery_fee_fils"`
	MinOrderFils      int            `json:"min_order_fils"`
	PaymentMethods    PaymentMethods `json:"payment_methods"`
	Hours             []BranchHours  `json:"hours,omitempty"`
}

type BranchStore struct {
	db *sql.DB
}

type PaymentMethods []PaymentMethod

func (p PaymentMethods) Strings() []string {
	paymentMethod := make([]string, 0, len(p))

	for _, method := range p {
		paymentMethod = append(paymentMethod, string(method))
	}

	return paymentMethod
}

func (p PaymentMethods) Validate() error {
	for _, method := range p {
		switch method {
		case PaymentMethodCash, PaymentMethodKnet, PaymentMethodMastercard, PaymentMethodAmex, PaymentMethodVisa,
			PaymentMethodApplePay, PaymentMethodGooglePay, PaymentMethodSamsungPay, PaymentMethodPaypal:
			continue
		default:
			return errors.New("invalid payment method")
		}
	}

	return nil
}

func (s *BranchStore) Create(ctx context.Context, b *Branch) error {

	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err = b.PaymentMethods.Validate(); err != nil {
		return err
	}

	if b.PhoneNumbers == nil {
		b.PhoneNumbers = []string{}
	}

	query := `
    	INSERT INTO branches (
           company_id, name, latitude, longitude, governorate, area, block, street, building_number, phone_numbers, email,
           delivery_time_min, delivery_time_max, min_order_fils, delivery_fee_fils, pre_order, payment_methods               
    	)
    	VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    	RETURNING id, is_accepting_orders, created_at, updated_at
	`

	err = tx.QueryRowContext(ctx, query,
		b.CompanyID,
		b.Name,
		b.Latitude,
		b.Longitude,
		b.Governorate,
		b.Area,
		b.Block,
		b.Street,
		b.BuildingNumber,
		pq.Array(b.PhoneNumbers),
		b.Email,
		b.DeliveryTimeMin,
		b.DeliveryTimeMax,
		b.MinOrderFils,
		b.DeliveryFeeFils,
		b.PreOrder,
		pq.Array(b.PaymentMethods.Strings()),
	).Scan(
		&b.ID,
		&b.IsAcceptingOrders,
		&b.CreatedAt,
		&b.UpdatedAt,
	)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrConflict
		}
		return err
	}

	hoursQuery := `
		INSERT INTO branch_hours (branch_id, day_of_week, opens_at, closes_at)
		VALUES ($1, $2, $3, $4)
		RETURNING id
	`

	for i := range b.Hours {

		b.Hours[i].BranchID = b.ID

		err = tx.QueryRowContext(ctx, hoursQuery,
			b.ID, b.Hours[i].DayOfWeek, b.Hours[i].OpensAt, b.Hours[i].ClosesAt,
		).Scan(&b.Hours[i].ID)

		if err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (s *BranchStore) ListRestaurants(ctx context.Context) ([]*RestaurantListItem, error) {
	query := `
		SELECT
			c.id, c.name, c.logo_url,
			b.id, b.name, b.governorate, b.area, b.is_accepting_orders,
			b.delivery_time_min, b.delivery_time_max, b.delivery_fee_fils, b.min_order_fils
		FROM branches b
		JOIN companies c ON c.id = b.company_id
		WHERE c.status = 'approved'
		ORDER BY b.is_accepting_orders DESC, c.name ASC;`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	rows, err := s.db.QueryContext(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := []*RestaurantListItem{}
	for rows.Next() {
		it := &RestaurantListItem{}
		if err := rows.Scan(
			&it.CompanyID, &it.CompanyName, &it.LogoURL,
			&it.BranchID, &it.BranchName, &it.Governorate, &it.Area, &it.IsAcceptingOrders,
			&it.DeliveryTimeMin, &it.DeliveryTimeMax, &it.DeliveryFeeFils, &it.MinOrderFils,
		); err != nil {
			return nil, err
		}
		items = append(items, it)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return items, nil
}

func (s *BranchStore) GetRestaurantDetail(ctx context.Context, branchID uuid.UUID) (*RestaurantDetail, error) {
	query := `
		SELECT
			c.id, c.name, c.description, c.logo_url,
			b.id, b.name, b.governorate, b.area, b.is_accepting_orders,
			b.delivery_time_min, b.delivery_time_max, b.delivery_fee_fils,
			b.min_order_fils, b.payment_methods
		FROM branches b
		JOIN companies c ON c.id = b.company_id
		WHERE b.id = $1 AND c.status = 'approved';`

	ctx, cancel := context.WithTimeout(ctx, QueryTimeoutDuration)
	defer cancel()

	detail := &RestaurantDetail{}
	var paymentMethods []string

	err := s.db.QueryRowContext(ctx, query, branchID).Scan(
		&detail.CompanyID,
		&detail.CompanyName,
		&detail.Description,
		&detail.LogoURL,
		&detail.BranchID,
		&detail.BranchName,
		&detail.Governorate,
		&detail.Area,
		&detail.IsAcceptingOrders,
		&detail.DeliveryTimeMin,
		&detail.DeliveryTimeMax,
		&detail.DeliveryFeeFils,
		&detail.MinOrderFils,
		pq.Array(&paymentMethods),
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	detail.PaymentMethods = make(PaymentMethods, 0, len(paymentMethods))
	for _, method := range paymentMethods {
		detail.PaymentMethods = append(detail.PaymentMethods, PaymentMethod(method))
	}

	hoursQuery := `
		SELECT id, branch_id, day_of_week, opens_at::text, closes_at::text
		FROM branch_hours
		WHERE branch_id = $1
		ORDER BY day_of_week ASC, opens_at ASC;`

	rows, err := s.db.QueryContext(ctx, hoursQuery, branchID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		hour := BranchHours{}
		if err := rows.Scan(&hour.ID, &hour.BranchID, &hour.DayOfWeek, &hour.OpensAt, &hour.ClosesAt); err != nil {
			return nil, err
		}
		detail.Hours = append(detail.Hours, hour)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return detail, nil
}
