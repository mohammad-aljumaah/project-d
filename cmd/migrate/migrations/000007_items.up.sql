CREATE TYPE item_type AS ENUM ('food', 'drink', 'dessert', 'side');
CREATE TYPE spice_level AS ENUM ('none', 'mild', 'medium', 'hot');

CREATE TABLE menu_categories
(
    id         UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    branch_id  UUID        NOT NULL REFERENCES branches (id) ON DELETE CASCADE,
    name       TEXT        NOT NULL,
    sort_order INT         NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_menu_categories_branch_id ON menu_categories (branch_id);

CREATE TABLE items
(
    id                       UUID PRIMARY KEY     DEFAULT gen_random_uuid(),
    category_id              UUID        NOT NULL REFERENCES menu_categories (id) ON DELETE CASCADE,
    name                     TEXT        NOT NULL,
    description              TEXT,
    image_url                TEXT,
    price_fils               INT         NOT NULL CHECK (price_fils >= 0),
    strikethrough_price_fils INT CHECK (strikethrough_price_fils > price_fils),
    item_type                item_type   NOT NULL DEFAULT 'food',
    spice_level              spice_level NOT NULL DEFAULT 'none',
    calories                 INT CHECK (calories >= 0),
    prep_time_minutes        INT CHECK (prep_time_minutes > 0),
    is_available             BOOLEAN     NOT NULL DEFAULT TRUE,
    deleted_at               TIMESTAMPTZ,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_items_category_id ON items (category_id);

CREATE TABLE item_options
(
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id          UUID    NOT NULL REFERENCES items (id) ON DELETE CASCADE,
    group_name       TEXT    NOT NULL,
    name             TEXT    NOT NULL,
    extra_price_fils INT     NOT NULL DEFAULT 0 CHECK (extra_price_fils >= 0),
    is_required      BOOLEAN NOT NULL DEFAULT FALSE,
    is_available     BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_item_options_item_id ON item_options (item_id);

CREATE TRIGGER menu_categories_updated_at
    BEFORE UPDATE
    ON menu_categories
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER items_updated_at
    BEFORE UPDATE
    ON items
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();