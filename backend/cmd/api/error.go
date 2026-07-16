package main

import (
	"net/http"
)

func (app *application) internalServerErrorResponse(w http.ResponseWriter, r *http.Request, err error) {

	app.logger.Errorw("Internal Server Error", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusInternalServerError, "Internal Server Error"); err != nil {
		app.logger.Errorw("Failed to write 'Internal Server Error' response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) forbiddenResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Warnw("Forbidden", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusForbidden, "Forbidden"); err != nil {
		app.logger.Errorw("Failed to write 'Forbidden' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) badRequestResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Warnw("Bad Request", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusBadRequest, err.Error()); err != nil {
		app.logger.Errorw("Failed to write 'Bad Request' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) notFoundResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Warnw("Not Found", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusNotFound, "Not Found"); err != nil {
		app.logger.Errorw("Failed to write 'Not Found' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) conflictResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Errorw("Conflict", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusConflict, "Conflict"); err != nil {
		app.logger.Errorw("Failed to write 'Conflict' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) unauthorizedResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Warnw("Unauthorized", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusUnauthorized, "Unauthorized"); err != nil {
		app.logger.Errorw("Failed to write 'Unauthorized' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) rateLimitExceededResponse(w http.ResponseWriter, r *http.Request, retryAfter string) {
	app.logger.Warnw("Rate limit exceeded", "method", r.Method, "path", r.URL.Path)

	w.Header().Set("Retry-After", retryAfter)

	if err := writeJSONError(w, http.StatusTooManyRequests, "Rate limit exceeded"); err != nil {
		app.logger.Errorw("Failed to write 'Rate limit exceeded' error response", "method", r.Method, "path", r.URL.Path, "error")
	}
}
