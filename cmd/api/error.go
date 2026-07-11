package main

import (
	"net/http"
)

func logResponse(a *application, message, method, path string, err error) {
	a.logger.Errorw(message, "method", method, "path", path, "error", err.Error())
}

func (app *application) InternalServerErrorResponse(w http.ResponseWriter, r *http.Request, err error) {

	app.logger.Errorw("Internal Server Error", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusInternalServerError, "Internal Server Error"); err != nil {
		app.logger.Errorw("Failed to write 'Internal Server Error' response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) BadRequestResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Warnw("Bad Request", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusBadRequest, err.Error()); err != nil {
		app.logger.Errorw("Failed to write 'Bad Request' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) NotFoundResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Warnw("Not Found", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusNotFound, "Not Found"); err != nil {
		app.logger.Errorw("Failed to write 'Not Found' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}

func (app *application) ConflictResponse(w http.ResponseWriter, r *http.Request, err error) {
	app.logger.Errorw("Conflict", "method", r.Method, "path", r.URL.Path, "error", err.Error())

	if err = writeJSONError(w, http.StatusConflict, "Conflict"); err != nil {
		app.logger.Errorw("Failed to write 'Conflict' error response", "method", r.Method, "path", r.URL.Path, "error", err.Error())
	}
}
