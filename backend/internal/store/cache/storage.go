package cache

import (
	"context"
	"project-d-backend/backend/internal/store"

	"github.com/go-redis/redis/v8"
	"github.com/google/uuid"
)

type Storage struct {
	Users interface {
		Get(context.Context, uuid.UUID) (*store.User, error)
		Set(context.Context, *store.User) error
		Delete(context.Context, uuid.UUID)
	}
}

func NewRedisStorage(rdb *redis.Client) Storage {
	return Storage{
		Users: &UserStore{rdb: rdb},
	}
}
