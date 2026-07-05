package store

type Voucher struct {
	ID        int64
	Name      string
	Discount  int64
	Status    string
	StartAt   string
	EndAt     string
	CreatedAt string
	UpdatedAt string
}
