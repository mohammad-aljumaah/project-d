package db

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	store2 "project-d-backend/backend/internal/store"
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

func Seed(storage store2.Storage, db *sql.DB) {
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

	log.Println("Seeding complete")
}

func generateUsers(num int) ([]*store2.User, error) {
	users := make([]*store2.User, num)

	for i := 0; i < num; i++ {
		firstName := fmt.Sprintf("%s%d", firstNames[i%len(firstNames)], i)
		lastName := fmt.Sprintf("%s%d", lastNames[i%len(lastNames)], i)
		phoneNumber := fmt.Sprintf("+1202555%04d", i+1)

		user := &store2.User{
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
