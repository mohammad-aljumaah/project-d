package db

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"project-d-backend/internal/store"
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

var phoneNumbers = []string{
	"+12025550101", "+12025550102", "+12025550103", "+12025550104", "+12025550105",
	"+12025550106", "+12025550107", "+12025550108", "+12025550109", "+12025550110",
	"+12025550111", "+12025550112", "+12025550113", "+12025550114", "+12025550115",
	"+12025550116", "+12025550117", "+12025550118", "+12025550119", "+12025550120",
	"+12025550121", "+12025550122", "+12025550123", "+12025550124", "+12025550125",
	"+12025550126", "+12025550127", "+12025550128", "+12025550129", "+12025550130",
	"+12025550131", "+12025550132", "+12025550133", "+12025550134", "+12025550135",
	"+12025550136", "+12025550137", "+12025550138", "+12025550139", "+12025550140",
	"+12025550141", "+12025550142", "+12025550143", "+12025550144", "+12025550145",
	"+12025550146", "+12025550147", "+12025550148", "+12025550149", "+12025550150",
}

func Seed(store store.Storage, db *sql.DB) {
	ctx := context.Background()

	users := generateUsers(100)

	for _, user := range users {
		if err := store.Users.Create(ctx, user); err != nil {
			log.Println("Error creating user:", err)
			return
		}
	}

	log.Println("Seeding complete")
}

func generateUsers(num int) []*store.User {
	users := make([]*store.User, num)

	password := "password"

	for i := 0; i < num; i++ {

		firstName := firstNames[i%len(firstNames)] + fmt.Sprintf("%d", i)
		lastName := lastNames[i%len(lastNames)] + fmt.Sprintf("%d", i)

		users[i] = &store.User{
			FirstName:    &firstName,
			LastName:     &lastName,
			Email:        firstNames[i%len(firstNames)] + fmt.Sprintf("%d", i) + "@example.com",
			PasswordHash: &password,
			PhoneNumber:  phoneNumbers[i%len(phoneNumbers)] + fmt.Sprintf("%d", i),
		}
	}

	return users
}
