package main

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/http"
	"project-d-backend/backend/internal/store"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

func titleCase(s string) string {
	s = strings.TrimSpace(strings.ToLower(s))
	if s == "" {
		return s
	}
	return strings.ToUpper(s[:1]) + s[1:]
}

type registerPayload struct {
	Email       string `json:"email" validate:"required,email,max=254"`
	FirstName   string `json:"first_name" validate:"required,min=2,max=100"`
	LastName    string `json:"last_name" validate:"required,min=2,max=100"`
	PhoneNumber string `json:"phone_number" validate:"required,e164"`
	Password    string `json:"password" validate:"required,min=8,max=72"`
}

func (app *application) registerUserHandler(w http.ResponseWriter, r *http.Request) {

	// Read payload
	var payload registerPayload

	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Validate payload
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	payload.FirstName = titleCase(payload.FirstName)
	payload.LastName = titleCase(payload.LastName)
	payload.Email = strings.ToLower(strings.TrimSpace(payload.Email))

	// Build user
	user := &store.User{
		Email:       payload.Email,
		FirstName:   &payload.FirstName,
		LastName:    &payload.LastName,
		PhoneNumber: &payload.PhoneNumber,
	}

	// Hash password
	if err := user.Password.Set(payload.Password); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// Create user
	ctx := r.Context()

	if err := app.store.Users.Create(ctx, user); err != nil {

		switch {
		case errors.Is(err, store.ErrDuplicateEmail):
			app.badRequestResponse(w, r, err)
		case errors.Is(err, store.ErrDuplicateUsername):
			app.badRequestResponse(w, r, err)
		case errors.Is(err, store.ErrDuplicatePhoneNumber):
			app.badRequestResponse(w, r, err)
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return

	}

	// Verify user email
	// TODO: send email verification

	if err := app.jsonResponse(w, http.StatusCreated, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
}

type loginPayload struct {
	Email    string `json:"email" validate:"required,email,max=254"`
	Password string `json:"password" validate:"required,min=8,max=72"`
}

type authTokenResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
}

type refreshTokenPayload struct {
	RefreshToken string `json:"refresh_token" validate:"required"`
}

func (app *application) loginUserHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	// Read Payload
	var payload loginPayload

	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Validate Payload
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Get user

	user, err := app.store.Users.GetByEmail(ctx, payload.Email)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.unauthorizedResponse(w, r, errors.New("invalid email or password"))
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	// Compare password
	if err = user.Password.Compare(payload.Password); err != nil {
		app.unauthorizedResponse(w, r, errors.New("invalid email or password"))
		return
	}

	// Generate access token
	accessToken, err := app.generateAccessToken(user)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// Generate refresh token
	refreshToken, err := app.createRefreshToken(ctx, user.Id)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// Build response
	data := authTokenResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
	}

	if err := app.jsonResponse(w, http.StatusOK, data); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
}

func (app *application) refreshTokenHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	// Read payload
	var payload refreshTokenPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Validate payload
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Hash refresh token
	refreshTokenHash := hashRefreshToken(payload.RefreshToken)

	// Get valid refresh token
	storedRefreshToken, err := app.store.RefreshTokens.GetValidByHash(ctx, refreshTokenHash)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.unauthorizedResponse(w, r, errors.New("invalid refresh token"))
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	// Get user
	user, err := app.store.Users.GetByID(ctx, storedRefreshToken.UserID)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.unauthorizedResponse(w, r, errors.New("invalid refresh token"))
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	// Revoke refresh token
	if err = app.store.RefreshTokens.Revoke(ctx, storedRefreshToken.ID); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// Generate access token
	accessToken, err := app.generateAccessToken(user)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// Generate refresh token
	newRefreshToken, err := app.createRefreshToken(ctx, user.Id)
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// Build response
	data := authTokenResponse{
		AccessToken:  accessToken,
		RefreshToken: newRefreshToken,
	}

	if err = app.jsonResponse(w, http.StatusOK, data); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
}

func (app *application) logoutUserHandler(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	// Read payload
	var payload refreshTokenPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Validate payload
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// Hash refresh token
	refreshTokenHash := hashRefreshToken(payload.RefreshToken)

	// Get valid refresh token
	storedRefreshToken, err := app.store.RefreshTokens.GetValidByHash(ctx, refreshTokenHash)
	if err != nil {
		switch {
		case errors.Is(err, store.ErrNotFound):
			app.unauthorizedResponse(w, r, errors.New("invalid refresh token"))
		default:
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	// Revoke refresh token
	if err = app.store.RefreshTokens.Revoke(ctx, storedRefreshToken.ID); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// send success response
	if err = app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
}

type changePasswordPayload struct {
	CurrentPassword string `json:"current_password" validate:"required"`
	NewPassword     string `json:"new_password" validate:"required,min=8,max=72"`
}

func (app *application) changePasswordHandler(w http.ResponseWriter, r *http.Request) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from request context"))
		return
	}

	var payload changePasswordPayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	// verify the current password
	if err := user.Password.Compare(payload.CurrentPassword); err != nil {
		app.unauthorizedResponse(w, r, errors.New("current password is incorrect"))
		return
	}

	// hash + store the new one
	if err := user.Password.Set(payload.NewPassword); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	ctx := r.Context()
	if err := app.store.Users.UpdatePassword(ctx, user); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	_ = app.store.RefreshTokens.RevokeAllForUser(ctx, user.Id)

	if err := app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

// ============================== Helper Functions ==============================

func (app *application) generateAccessToken(user *store.User) (string, error) {
	now := time.Now()

	claims := jwt.RegisteredClaims{
		Subject:   user.Id.String(),
		ExpiresAt: jwt.NewNumericDate(now.Add(app.config.auth.accessToken.expiration)),
		IssuedAt:  jwt.NewNumericDate(now),
		NotBefore: jwt.NewNumericDate(now),
		Issuer:    app.config.auth.accessToken.issuer,
		Audience:  []string{app.config.auth.accessToken.issuer},
	}

	return app.authenticator.GenerateToken(claims)
}

func generateRefreshTokenPlaintext() (string, error) {
	bytes := make([]byte, 32)

	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}

	return base64.RawURLEncoding.EncodeToString(bytes), nil
}

func hashRefreshToken(token string) []byte {
	hash := sha256.Sum256([]byte(token))
	return hash[:]
}

func (app *application) createRefreshToken(ctx context.Context, userID uuid.UUID) (string, error) {
	plaintext, err := generateRefreshTokenPlaintext()
	if err != nil {
		return "", err
	}

	refreshToken := &store.RefreshToken{
		ID:        uuid.New(),
		UserID:    userID,
		TokenHash: hashRefreshToken(plaintext),
		ExpiresAt: time.Now().Add(app.config.auth.refreshToken.expiration),
	}

	if err := app.store.RefreshTokens.Create(ctx, refreshToken); err != nil {
		return "", err
	}

	return plaintext, nil
}
