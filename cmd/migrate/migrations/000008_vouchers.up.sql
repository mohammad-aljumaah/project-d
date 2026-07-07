CREATE TYPE voucher_scope AS ENUM ('global', 'company', 'branch');
CREATE TYPE discount_type AS ENUM ('percent', 'fixed');

CREATE TABLE vouchers
(
    id                UUID PRIMARY KEY       DEFAULT gen_random_uuid(),
    code              TEXT          NOT NULL UNIQUE CHECK (code = UPPER(code)),
    scope             voucher_scope NOT NULL,
    company_id        UUID REFERENCES companies (id),
    discount_type     discount_type NOT NULL,
    discount_value    INT           NOT NULL CHECK (discount_value > 0),
    min_order_fils    INT           NOT NULL DEFAULT 0 CHECK (min_order_fils >= 0),
    max_uses          INT CHECK (max_uses > 0), -- NULL = unlimited
    max_uses_per_user INT           NOT NULL DEFAULT 1 CHECK (max_uses_per_user > 0),
    used_count        INT           NOT NULL DEFAULT 0 CHECK (used_count >= 0),
    starts_at         TIMESTAMPTZ   NOT NULL,
    expires_at        TIMESTAMPTZ   NOT NULL,
    is_active         BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CHECK (expires_at > starts_at),
    CHECK (discount_type <> 'percent' OR discount_value <= 100),
    CHECK (
        (scope = 'global' AND company_id IS NULL) OR
        (scope <> 'global' AND company_id IS NOT NULL)
        )
);

CREATE INDEX idx_vouchers_company_id ON vouchers (company_id);

CREATE TABLE voucher_branches
(
    voucher_id UUID NOT NULL REFERENCES vouchers (id) ON DELETE CASCADE,
    branch_id  UUID NOT NULL REFERENCES branches (id) ON DELETE CASCADE,
    PRIMARY KEY (voucher_id, branch_id)
);

CREATE INDEX idx_voucher_branches_branch_id ON voucher_branches (branch_id);

CREATE TABLE voucher_redemptions
(
    id         UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    voucher_id UUID        NOT NULL REFERENCES vouchers (id),
    user_id    UUID        NOT NULL REFERENCES users (id),
    order_id   UUID        NOT NULL UNIQUE, -- FK added in the orders migration
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_voucher_redemptions_voucher_user
    ON voucher_redemptions (voucher_id, user_id);

CREATE TRIGGER vouchers_updated_at
    BEFORE UPDATE
    ON vouchers
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();