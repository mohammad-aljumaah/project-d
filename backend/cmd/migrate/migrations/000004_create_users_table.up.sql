CREATE TYPE user_status AS ENUM ('active', 'suspended', 'deleted');

CREATE TABLE users
(
    id                       UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    email                    TEXT        NOT NULL UNIQUE,
    first_name               TEXT,
    last_name                TEXT,
    phone_number             TEXT        NOT NULL UNIQUE,
    password_hash            TEXT,
    email_verified_at        TIMESTAMPTZ,
    phone_number_verified_at TIMESTAMPTZ,
    status                   user_status NOT NULL DEFAULT 'active',
    role_id                  BIGINT      NOT NULL DEFAULT 1 REFERENCES roles(id),
    deleted_at               TIMESTAMPTZ,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version                  INT         NOT NULL DEFAULT 0
);

CREATE INDEX idx_users_role_id ON users(role_id);

CREATE TRIGGER users_updated_at
    BEFORE UPDATE
    ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();