package main

import (
	"log"
	"net/http"
)

func (app *application) InternalServerErrorResponse(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("Internal Server Error: %s, Path: %s, Error: %s", r.Method, r.URL.Path, err)

	writeJSONError(w, http.StatusInternalServerError, "Internal Server Error")
}

func (app *application) BadRequestResponse(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("Bad Request: %s, Path: %s, Error: %s", r.Method, r.URL.Path, err)

	writeJSONError(w, http.StatusBadRequest, err.Error())
}

func (app *application) NotFoundResponse(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("Not Found: %s, Path: %s, Error: %s", r.Method, r.URL.Path, err)

	writeJSONError(w, http.StatusNotFound, "Not Found")
}
