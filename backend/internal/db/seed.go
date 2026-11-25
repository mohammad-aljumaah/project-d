package db

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"project-d-backend/backend/internal/store"

	"github.com/google/uuid"
)

var firstNames = []string{
	"James", "John", "Robert", "Michael", "William",
	"David", "Richard", "Joseph", "Thomas", "Charles",
	"Christopher", "Daniel", "Matthew", "Anthony", "Mark",
	"Donald", "Steven", "Paul", "Andrew", "Joshua",
	"Kenneth", "Kevin", "Brian", "George", "Edward",
	"Ronald", "Timothy", "Jason", "Jeffrey", "Ryan",
	"Jacob", "Gary", "Nicholas", "Eric", "Jonathan",
	"Stephen", "Larry", "Justin", "Scott", "Brandon",
	"Benjamin", "Samuel", "Gregory", "Frank", "Alexander",
	"Raymond", "Patrick", "Jack", "Dennis", "Jerry",
}

var lastNames = []string{
	"Smith", "Johnson", "Williams", "Brown", "Jones",
	"Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
	"Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
	"Thomas", "Taylor", "Moore", "Jackson", "Martin",
	"Lee", "Perez", "Thompson", "White", "Harris",
	"Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
	"Walker", "Young", "Allen", "King", "Wright",
	"Scott", "Torres", "Nguyen", "Hill", "Flores",
	"Green", "Adams", "Nelson", "Baker", "Hall",
	"Rivera", "Campbell", "Mitchell", "Carter", "Roberts",
}

func Seed(storage store.Storage, db *sql.DB) {
	ctx := context.Background()

	users, err := generateUsers(100)
	if err != nil {
		log.Println("Error generating users:", err)
		return
	}

	for _, user := range users {
		if err := storage.Users.Create(ctx, user); err != nil {
			log.Println("Error creating user:", err)
			return
		}
	}

	// seed restaurants
	if err := seedRestaurants(storage, db); err != nil {
		log.Println("Error seeding restaurants:", err)
		return
	}

	log.Println("Seeding complete")
}

func generateUsers(num int) ([]*store.User, error) {
	users := make([]*store.User, num)

	for i := 0; i < num; i++ {
		firstName := fmt.Sprintf("%s%d", firstNames[i%len(firstNames)], i)
		lastName := fmt.Sprintf("%s%d", lastNames[i%len(lastNames)], i)
		phoneNumber := fmt.Sprintf("+1202555%04d", i+1)

		user := &store.User{
			FirstName:   &firstName,
			LastName:    &lastName,
			Email:       fmt.Sprintf("%s%d@example.com", firstNames[i%len(firstNames)], i),
			PhoneNumber: &phoneNumber,
		}

		if err := user.Password.Set("password"); err != nil {
			return nil, err
		}

		users[i] = user
	}

	return users, nil
}

func seedRestaurants(storage store.Storage, db *sql.DB) error {
	ctx := context.Background()

	logo := func(u string) *string { return &u }
	desc := func(d string) *string { return &d }
	tmin := func(n int) *int { return &n }

	type seedRestaurant struct {
		company store.Company
		branch  store.Branch
	}

	restaurants := []seedRestaurant{
		{
			company: store.Company{
				Name:         "Burger House",
				LegalName:    "Burger House Co. WLL",
				Description:  desc("Juicy smash burgers"),
				LogoURL:      logo("https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200"),
				ContactEmail: "hi@burgerhouse.kw",
				ContactPhone: "+96522001100",
			},
			branch: store.Branch{
				Name:            "Salmiya",
				Governorate:     "Hawalli",
				Area:            "Salmiya",
				MinOrderFils:    1000,
				DeliveryFeeFils: 500,
				DeliveryTimeMin: tmin(25),
				DeliveryTimeMax: tmin(35),
				PaymentMethods:  store.PaymentMethods{store.PaymentMethodCash, store.PaymentMethodKnet},
			},
		},
		{
			company: store.Company{
				Name:         "Pizza Corner",
				LegalName:    "Pizza Corner Co. WLL",
				Description:  desc("Wood-fired pizzas"),
				LogoURL:      logo("https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=200"),
				ContactEmail: "hi@pizzacorner.kw",
				ContactPhone: "+96522002200",
			},
			branch: store.Branch{
				Name:            "Kuwait City",
				Governorate:     "Al Asimah",
				Area:            "Sharq",
				MinOrderFils:    1500,
				DeliveryFeeFils: 0,
				DeliveryTimeMin: tmin(30),
				DeliveryTimeMax: tmin(45),
				PaymentMethods:  store.PaymentMethods{store.PaymentMethodCash, store.PaymentMethodKnet, store.PaymentMethodVisa},
			},
		},
		{
			company: store.Company{
				Name:         "Shawarma Time",
				LegalName:    "Shawarma Time Co. WLL",
				Description:  desc("Authentic Arabic grills"),
				LogoURL:      logo("https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=200"),
				ContactEmail: "hi@shawarmatime.kw",
				ContactPhone: "+96522003300",
			},
			branch: store.Branch{
				Name:            "Jahra",
				Governorate:     "Jahra",
				Area:            "Jahra",
				MinOrderFils:    750,
				DeliveryFeeFils: 750,
				DeliveryTimeMin: tmin(20),
				DeliveryTimeMax: tmin(30),
				PaymentMethods:  store.PaymentMethods{store.PaymentMethodCash},
			},
		},
	}

	for _, rest := range restaurants {
		company := rest.company
		if err := storage.Companies.Create(ctx, &company); err != nil {
			return fmt.Errorf("create company %s: %w", company.Name, err)
		}

		// companies default to 'pending' — approve so they show in the app
		if _, err := db.ExecContext(ctx,
			`UPDATE companies SET status = 'approved' WHERE id = $1`, company.ID,
		); err != nil {
			return fmt.Errorf("approve %s: %w", company.Name, err)
		}

		branch := rest.branch
		branch.CompanyID = company.ID
		if err := storage.Branches.Create(ctx, &branch); err != nil {
			return fmt.Errorf("create branch %s: %w", company.Name, err)
		}

		// Seed is intended for a fresh database. Re-running needs a truncate first.
		if err := seedMenu(ctx, storage, db, company.Name, branch.ID); err != nil {
			return fmt.Errorf("seed menu %s: %w", company.Name, err)
		}
	}

	return nil
}

func seedMenu(ctx context.Context, storage store.Storage, db *sql.DB, companyName string, branchID uuid.UUID) error {
	str := func(s string) *string { return &s }
	intp := func(n int) *int { return &n }

	type seedItem struct {
		name        string
		description string
		imageURL    string
		priceFils   int
		itemType    store.ItemType
		spiceLevel  store.SpiceLevel
		calories    *int
	}

	type seedCategory struct {
		name      string
		sortOrder int
		items     []seedItem
	}

	var categories []seedCategory

	switch companyName {
	case "Burger House":
		categories = []seedCategory{
			{
				name:      "Burgers",
				sortOrder: 1,
				items: []seedItem{
					{name: "Classic Cheeseburger", description: "Beef patty, cheddar, pickles, house sauce", imageURL: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", priceFils: 1500, itemType: store.ItemTypeFood, calories: intp(720)},
					{name: "Double Smash Burger", description: "Two smashed patties, double cheese, grilled onions", imageURL: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400", priceFils: 2250, itemType: store.ItemTypeFood, calories: intp(980)},
					{name: "Chicken Burger", description: "Crispy chicken, lettuce, garlic mayo", imageURL: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400", priceFils: 1750, itemType: store.ItemTypeFood, spiceLevel: store.SpiceLevelMild, calories: intp(760)},
				},
			},
			{
				name:      "Sides",
				sortOrder: 2,
				items: []seedItem{
					{name: "Fries", description: "Golden crispy fries", imageURL: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400", priceFils: 750, itemType: store.ItemTypeSide, calories: intp(420)},
					{name: "Onion Rings", description: "Crispy battered onion rings", imageURL: "https://images.unsplash.com/photo-1639024471283-03518883512d?w=400", priceFils: 850, itemType: store.ItemTypeSide, calories: intp(380)},
				},
			},
			{
				name:      "Drinks",
				sortOrder: 3,
				items: []seedItem{
					{name: "Soft Drink", description: "Chilled canned soft drink", imageURL: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400", priceFils: 500, itemType: store.ItemTypeDrink},
					{name: "Water", description: "Bottled water", imageURL: "https://images.unsplash.com/photo-1564419320461-6870880221ad?w=400", priceFils: 250, itemType: store.ItemTypeDrink},
				},
			},
		}

	case "Pizza Corner":
		categories = []seedCategory{
			{
				name:      "Pizzas",
				sortOrder: 1,
				items: []seedItem{
					{name: "Margherita", description: "Tomato sauce, mozzarella, fresh basil", imageURL: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400", priceFils: 2250, itemType: store.ItemTypeFood, calories: intp(860)},
					{name: "Pepperoni Pizza", description: "Mozzarella, pepperoni, oregano", imageURL: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400", priceFils: 2750, itemType: store.ItemTypeFood, spiceLevel: store.SpiceLevelMild, calories: intp(980)},
					{name: "Chicken Ranch Pizza", description: "Grilled chicken, ranch sauce, sweetcorn", imageURL: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", priceFils: 2950, itemType: store.ItemTypeFood, calories: intp(1040)},
				},
			},
			{
				name:      "Starters",
				sortOrder: 2,
				items: []seedItem{
					{name: "Garlic Bread", description: "Toasted bread with garlic butter", imageURL: "https://images.unsplash.com/photo-1619531040576-f9416740661f?w=400", priceFils: 900, itemType: store.ItemTypeSide, calories: intp(360)},
					{name: "Mozzarella Sticks", description: "Fried mozzarella with marinara dip", imageURL: "https://images.unsplash.com/photo-1548340748-6d2b7d7da280?w=400", priceFils: 1250, itemType: store.ItemTypeSide, calories: intp(520)},
				},
			},
			{
				name:      "Drinks",
				sortOrder: 3,
				items: []seedItem{
					{name: "Soft Drink", description: "Chilled canned soft drink", imageURL: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400", priceFils: 500, itemType: store.ItemTypeDrink},
					{name: "Iced Tea", description: "Lemon iced tea", imageURL: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400", priceFils: 650, itemType: store.ItemTypeDrink},
				},
			},
		}

	case "Shawarma Time":
		categories = []seedCategory{
			{
				name:      "Shawarma",
				sortOrder: 1,
				items: []seedItem{
					{name: "Chicken Shawarma", description: "Chicken shawarma, garlic sauce, pickles", imageURL: "https://images.unsplash.com/photo-1633321088355-d0f81134ca3b?w=400", priceFils: 750, itemType: store.ItemTypeFood, spiceLevel: store.SpiceLevelMild, calories: intp(520)},
					{name: "Beef Shawarma", description: "Beef shawarma, tahini, onions, parsley", imageURL: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=400", priceFils: 850, itemType: store.ItemTypeFood, calories: intp(560)},
					{name: "Shawarma Plate", description: "Mixed shawarma, fries, garlic, pickles", imageURL: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400", priceFils: 1800, itemType: store.ItemTypeFood, calories: intp(950)},
				},
			},
			{
				name:      "Grills",
				sortOrder: 2,
				items: []seedItem{
					{name: "Chicken Kebab", description: "Two skewers with rice and salad", imageURL: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400", priceFils: 2250, itemType: store.ItemTypeFood, calories: intp(820)},
					{name: "Mixed Grill", description: "Kebab, tawook, lamb kofta, rice", imageURL: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400", priceFils: 3500, itemType: store.ItemTypeFood, calories: intp(1250)},
				},
			},
			{
				name:      "Sides",
				sortOrder: 3,
				items: []seedItem{
					{name: "Hummus", description: "Creamy hummus with olive oil", imageURL: "https://images.unsplash.com/photo-1577805947697-89e18249d767?w=400", priceFils: 650, itemType: store.ItemTypeSide, calories: intp(300)},
					{name: "Tabbouleh", description: "Parsley, tomato, bulgur, lemon dressing", imageURL: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=400", priceFils: 700, itemType: store.ItemTypeSide, calories: intp(180)},
				},
			},
		}

	default:
		return nil
	}

	for _, category := range categories {
		var categoryID uuid.UUID
		if err := db.QueryRowContext(ctx,
			`INSERT INTO menu_categories (branch_id, name, sort_order)
			 VALUES ($1, $2, $3)
			 RETURNING id`,
			branchID, category.name, category.sortOrder,
		).Scan(&categoryID); err != nil {
			return err
		}

		for _, seededItem := range category.items {
			item := &store.Item{
				CategoryID:      categoryID,
				Name:            seededItem.name,
				Description:     str(seededItem.description),
				ImageURL:        str(seededItem.imageURL),
				PriceFils:       seededItem.priceFils,
				ItemType:        seededItem.itemType,
				SpiceLevel:      seededItem.spiceLevel,
				Calories:        seededItem.calories,
				IsAvailable:     true,
				PrepTimeMinutes: intp(15),
			}
			if item.SpiceLevel == "" {
				item.SpiceLevel = store.SpiceLevelNone
			}
			if err := storage.Items.Create(ctx, item); err != nil {
				return err
			}
		}
	}

	return nil
}
