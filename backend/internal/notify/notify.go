package notify

import "go.uber.org/zap"

// Sender delivers a message to an email or phone. Swap the implementation
// (console → SendGrid/Twilio) without touching callers.
type Sender interface {
	Send(to, subject, message string) error
}

// ConsoleSender just logs — the dev/fake implementation.
type ConsoleSender struct {
	Logger *zap.SugaredLogger
}

func (s ConsoleSender) Send(to, subject, message string) error {
	s.Logger.Infow("📨 FAKE SEND",
		"to", to,
		"subject", subject,
		"message", message,
	)
	return nil
}
