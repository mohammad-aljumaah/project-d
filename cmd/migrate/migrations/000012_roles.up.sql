CREATE TABLE IF NOT EXISTS roles
(
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL UNIQUE,
    level       int          NOT NULL DEFAULT 0,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO roles (name, description, level)
VALUES
    ('customer', 'Can browse restaurants, place orders, and manage their own account', 1),
    ('driver', 'Can accept delivery jobs and update delivery status', 10),
    ('merchant', 'Can manage restaurants, branches, items, and orders', 30),
    ('admin', 'Can manage the platform', 100);

CREATE TRIGGER roles_updated_at
    BEFORE UPDATE
    ON roles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();