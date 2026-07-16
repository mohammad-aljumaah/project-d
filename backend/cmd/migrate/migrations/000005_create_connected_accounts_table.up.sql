CREATE TABLE connected_accounts
(
    id                  UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    user_id             UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    provider            TEXT        NOT NULL, -- 'google', 'apple'
    provider_account_id TEXT        NOT NULL, -- ('google' or 'apple')'s ID for this person
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (provider, provider_account_id)
);

CREATE INDEX idx_connected_accounts_user_id ON connected_accounts (user_id);

CREATE TRIGGER connected_accounts_updated_at
    BEFORE UPDATE
    ON connected_accounts
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();