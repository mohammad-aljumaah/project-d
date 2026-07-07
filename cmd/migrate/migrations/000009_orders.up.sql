CREATE TYPE order_status AS ENUM (
    'pending', 'confirmed', 'preparing',
    'out_for_delivery', 'delivered', 'cancelled'
);

CREATE TABLE orders
(
    id                   UUID PRIMARY KEY      DEFAULT gen_random_uuid(),
    user_id              UUID         NOT NULL REFERENCES users (id),
    branch_id            UUID         NOT NULL REFERENCES branches (id),
    voucher_id           UUID REFERENCES vouchers (id),
    address_id           UUID REFERENCES addresses (id),
    -- address snapshot (frozen at order time)
    address_text         TEXT         NOT NULL,
    latitude             NUMERIC(9, 6),
    longitude            NUMERIC(9, 6),
    -- ---------------------------------------
    status               order_status NOT NULL DEFAULT 'pending',
    include_cutlery      BOOLEAN      NOT NULL DEFAULT FALSE,
    special_instructions TEXT,
    subtotal_fils        INT          NOT NULL CHECK (subtotal_fils >= 0),
    delivery_fee_fils    INT          NOT NULL CHECK (delivery_fee_fils >= 0),
    discount_fils        INT          NOT NULL DEFAULT 0 CHECK (discount_fils >= 0),
    total_fils           INT          NOT NULL CHECK (total_fils >= 0),
    cancelled_at         TIMESTAMPTZ,
    cancellation_reason  TEXT,
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CHECK (total_fils = subtotal_fils + delivery_fee_fils - discount_fils)
);

CREATE INDEX idx_orders_user_id ON orders (user_id);
CREATE INDEX idx_orders_branch_id ON orders (branch_id);
CREATE INDEX idx_orders_status ON orders (status);

CREATE TABLE order_items
(
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    item_id         UUID REFERENCES items (id),
    item_name       TEXT NOT NULL,                              -- snapshot
    unit_price_fils INT  NOT NULL CHECK (unit_price_fils >= 0), -- snapshot
    quantity        INT  NOT NULL CHECK (quantity > 0),
    options         JSONB,                                      -- snapshot of chosen options
    notes           TEXT
);

CREATE INDEX idx_order_items_order_id ON order_items (order_id);

-- closes the chicken-and-egg FK from migration 000008
ALTER TABLE voucher_redemptions
    ADD CONSTRAINT fk_voucher_redemptions_order
        FOREIGN KEY (order_id) REFERENCES orders (id);

CREATE TRIGGER orders_updated_at
    BEFORE UPDATE
    ON orders
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();