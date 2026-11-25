package main

import (
	"context"
	"errors"
	"net/http"
	store2 "project-d-backend/backend/internal/store"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

func (app *application) AccessTokenMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			app.unauthorizedResponse(w, r, errors.New("missing authorization header"))
			return
		}

		parts := strings.Fields(authHeader)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
			app.unauthorizedResponse(w, r, errors.New("invalid authorization header format"))
			return
		}

		rawToken := parts[1]

		token, err := app.authenticator.ValidateToken(rawToken)
		if err != nil {
			app.unauthorizedResponse(w, r, err)
			return
		}

		if !token.Valid {
			app.unauthorizedResponse(w, r, errors.New("invalid access token"))
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			app.unauthorizedResponse(w, r, errors.New("invalid token claims"))
			return
		}

		sub, err := claims.GetSubject()
		if err != nil {
			app.unauthorizedResponse(w, r, errors.New("missing token subject"))
			return
		}

		userID, err := uuid.Parse(sub)
		if err != nil {
			app.unauthorizedResponse(w, r, errors.New("invalid token subject"))
			return
		}

		user, err := app.getUser(r.Context(), userID)
		if err != nil {
			switch {
			case errors.Is(err, store2.ErrNotFound):
				app.unauthorizedResponse(w, r, err)
			default:
				app.internalServerErrorResponse(w, r, err)
			}
			return
		}

		ctx := context.WithValue(r.Context(), userContext, user)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func (app *application) checkRolePrecedence(ctx context.Context, user *store2.User, roleName string) (bool, error) {

	role, err := app.store.Roles.GetByName(ctx, roleName)
	if err != nil {
		return false, err
	}

	return user.Role.Level >= role.Level, nil
}

func (app *application) getUser(ctx context.Context, userID uuid.UUID) (*store2.User, error) {

	if !app.config.redisCfg.enabled {
		return app.store.Users.GetByID(ctx, userID)
	}

	user, err := app.cacheStorage.Users.Get(ctx, userID)
	if err != nil {
		return nil, err
	}

	if user == nil {

		user, err = app.store.Users.GetByID(ctx, userID)
		if err != nil {
			return nil, err
		}

		if err = app.cacheStorage.Users.Set(ctx, user); err != nil {
			return nil, err
		}

	}

	return user, nil
}

func (app *application) RateLimiterMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		if app.config.rateLimiter.Enabled {

			if allow, retryAfter := app.rateLimiter.Allow(r.RemoteAddr); !allow {
				app.rateLimitExceededResponse(w, r, retryAfter.String())
				return
			}
		}

		next.ServeHTTP(w, r)
	})
}
