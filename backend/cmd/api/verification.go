package main

import (
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"fmt"
	"math/big"
	"net/http"
	"project-d-backend/backend/internal/store"
	"time"
)

const (
	verificationCodeTTL = 10 * time.Minute
)

// generate a random 6-digit code
func generateSixDigitCode() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(1000000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", n.Int64()), nil
}

func hashCode(code string) []byte {
	h := sha256.Sum256([]byte(code))
	return h[:]
}

// ---- generic send helper ----
func (app *application) sendVerification(w http.ResponseWriter, r *http.Request, target store.VerificationTarget) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	code, err := generateSixDigitCode()
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	vc := &store.VerificationCode{
		UserID:    user.Id,
		Target:    target,
		CodeHash:  hashCode(code),
		ExpiresAt: time.Now().Add(verificationCodeTTL),
	}
	if err := app.store.VerificationCodes.Create(r.Context(), vc); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	// "send" it — console in dev
	var to, subject string
	if target == store.VerificationTargetEmail {
		to = user.Email
		subject = "Your Wasel verification code"
	} else if user.PhoneNumber != nil {
		to = *user.PhoneNumber
		subject = "Wasel code"
	}
	msg := fmt.Sprintf("Your Wasel verification code is %s. It expires in 10 minutes.", code)
	if err := app.sender.Send(to, subject, msg); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	if err := app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

// ---- generic verify helper ----
type verifyCodePayload struct {
	Code string `json:"code" validate:"required,len=6,numeric"`
}

func (app *application) verifyCode(w http.ResponseWriter, r *http.Request, target store.VerificationTarget) {
	user, ok := getUserFromContext(r)
	if !ok {
		app.internalServerErrorResponse(w, r, errors.New("user missing from context"))
		return
	}

	var payload verifyCodePayload
	if err := readJSON(w, r, &payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}
	if err := Validate.Struct(payload); err != nil {
		app.badRequestResponse(w, r, err)
		return
	}

	ctx := r.Context()
	vc, err := app.store.VerificationCodes.GetValid(ctx, user.Id, target)
	if err != nil {
		if errors.Is(err, store.ErrNotFound) {
			app.badRequestResponse(w, r, errors.New("no valid code — request a new one"))
		} else {
			app.internalServerErrorResponse(w, r, err)
		}
		return
	}

	// constant-time-ish compare via hash equality
	if !bytesEqual(vc.CodeHash, hashCode(payload.Code)) {
		app.badRequestResponse(w, r, errors.New("incorrect code"))
		return
	}

	// consume + mark verified
	if err := app.store.VerificationCodes.Consume(ctx, vc.ID); err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}
	if target == store.VerificationTargetEmail {
		err = app.store.Users.MarkEmailVerified(ctx, user.Id)
	} else {
		err = app.store.Users.MarkPhoneVerified(ctx, user.Id)
	}
	if err != nil {
		app.internalServerErrorResponse(w, r, err)
		return
	}

	if err := app.jsonResponse(w, http.StatusNoContent, nil); err != nil {
		app.internalServerErrorResponse(w, r, err)
	}
}

func bytesEqual(a, b []byte) bool {
	if len(a) != len(b) {
		return false
	}
	var v byte
	for i := range a {
		v |= a[i] ^ b[i]
	}
	return v == 0
}

// ---- the four route handlers ----
func (app *application) sendEmailVerificationHandler(w http.ResponseWriter, r *http.Request) {
	app.sendVerification(w, r, store.VerificationTargetEmail)
}
func (app *application) verifyEmailTokenHandler(w http.ResponseWriter, r *http.Request) {
	app.verifyCode(w, r, store.VerificationTargetEmail)
}
func (app *application) sendPhoneVerificationHandler(w http.ResponseWriter, r *http.Request) {
	app.sendVerification(w, r, store.VerificationTargetPhone)
}
func (app *application) verifyPhoneTokenHandler(w http.ResponseWriter, r *http.Request) {
	app.verifyCode(w, r, store.VerificationTargetPhone)
}
