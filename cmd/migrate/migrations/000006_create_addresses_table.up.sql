CREATE TABLE addresses
(
    id              UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    user_id         UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    label           TEXT,                 -- 'Home', 'Work'
    latitude        NUMERIC(9, 6),
    longitude       NUMERIC(9, 6),
    governorate     TEXT        NOT NULL, -- 'Mubarak Al-Kabeer'
    area            TEXT        NOT NULL, -- 'Sabah Al-Salem'
    block           TEXT        NOT NULL,
    street          TEXT        NOT NULL,
    building_number TEXT        NOT NULL,
    floor           TEXT,
    apartment       TEXT,
    notes           TEXT,                 -- 'ring the bell twice'
    is_default      BOOLEAN     NOT NULL DEFAULT FALSE,
    deleted_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_addresses_user_id ON addresses (user_id);

CREATE TRIGGER addresses_updated_at
    BEFORE UPDATE
    ON addresses
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();