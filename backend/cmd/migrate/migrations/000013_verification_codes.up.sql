CREATE TABLE verification_codes (
                                    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                    user_id     UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
                                    target      TEXT        NOT NULL,          -- 'email' or 'phone'
                                    code_hash   BYTEA       NOT NULL,
                                    expires_at  TIMESTAMPTZ NOT NULL,
                                    consumed_at TIMESTAMPTZ,
                                    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_verification_codes_user_target
    ON verification_codes (user_id, target)
    WHERE consumed_at IS NULL;