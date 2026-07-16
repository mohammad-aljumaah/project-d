package main

import (
	"encoding/json"
	"net/http"

	"github.com/go-playground/validator/v10"
)

var Validate *validator.Validate

func init() {
	Validate = validator.New(validator.WithRequiredStructEnabled())
}

// StatusResponse represents the status of a JSON response
type StatusResponse string

const (

	// StatusResponseSuccess Status of a successful JSON response
	StatusResponseSuccess StatusResponse = "success"

	// StatusResponseError Status of an error JSON response
	StatusResponseError StatusResponse = "error"
)

// SuccessResponse represents the standard structure of a successful JSON response.
type SuccessResponse struct {
	Status StatusResponse `json:"status"`
	Data   any            `json:"data"`
}

// ErrorResponse represents the standard structure of an error JSON response.
type ErrorResponse struct {
	Status StatusResponse `json:"status"`
	Data   any            `json:"data"`
}

// MessageResponse represents a simple message response for handlers that have no content to return.
type MessageResponse struct {
	Message string `json:"message"`
}

// writeJSON Sends JSON response with the given status code and data, Using the standard success JSON response.
func writeJSON(w http.ResponseWriter, status int, data any) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)

	return json.NewEncoder(w).Encode(data)
}

// writeJSONError Sends JSON error response with the given status code and error message, Using the standard error JSON response.
func writeJSONError(w http.ResponseWriter, status int, message string) error {
	return writeJSON(w, status, ErrorResponse{
		Status: StatusResponseError,
		Data: map[string]string{
			"error": message,
		},
	})
}

// readJSON Reads JSON request body and stores it in the given data
func readJSON(w http.ResponseWriter, r *http.Request, data any) error {
	maxBytes := 1_048_576 // 1 MB
	r.Body = http.MaxBytesReader(w, r.Body, int64(maxBytes))

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	return decoder.Decode(data)
}

// jsonResponse Sends JSON response with the given status code and data, Using the standard success JSON response.
func (app *application) jsonResponse(w http.ResponseWriter, status int, data any) error {

	// If there is no data, send response with no payload.
	if data == nil {
		w.WriteHeader(status)
		return nil
	}

	envelope := SuccessResponse{
		Status: StatusResponseSuccess,
		Data:   data,
	}

	return writeJSON(w, status, &envelope)
}
