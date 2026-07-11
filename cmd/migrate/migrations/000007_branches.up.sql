CREATE TABLE branches
(
    id                  UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    company_id          UUID        NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
    name                TEXT        NOT NULL UNIQUE,              -- 'Salmiya Branch'
    latitude            NUMERIC(9, 6),
    longitude           NUMERIC(9, 6),
    governorate         TEXT        NOT NULL,
    area                TEXT        NOT NULL,
    block               TEXT,
    street              TEXT,
    building_number     TEXT,
    phone_numbers       TEXT[]      NOT NULL DEFAULT '{}',
    email               TEXT,
    is_accepting_orders BOOLEAN     NOT NULL DEFAULT TRUE,
    delivery_time_min   INT,                               -- minutes
    delivery_time_max   INT,
    min_order_fils      INT         NOT NULL DEFAULT 0 CHECK (min_order_fils >= 0),
    delivery_fee_fils   INT         NOT NULL DEFAULT 0 CHECK (delivery_fee_fils >= 0),
    pre_order           BOOLEAN     NOT NULL DEFAULT FALSE,
    payment_methods     TEXT[]      NOT NULL DEFAULT '{}', -- 'cash','knet','card'
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()

    CONSTRAINT branches_payment_methods_check CHECK (
        payment_methods <@ ARRAY[
            'cash',
            'knet',
            'visa',
            'mastercard',
            'amex',
            'apple_pay',
            'google_pay',
            'samsung_pay',
            'paypal'
            ]::TEXT[]
    )
);



CREATE INDEX idx_branches_company_id ON branches (company_id);

CREATE TABLE branch_hours
(
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id   UUID NOT NULL REFERENCES branches (id) ON DELETE CASCADE,
    day_of_week INT  NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
    opens_at    TIME NOT NULL,
    closes_at   TIME NOT NULL
);

CREATE INDEX idx_branch_hours_branch_id ON branch_hours (branch_id);

CREATE TRIGGER branches_updated_at
    BEFORE UPDATE
    ON branches
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();