DROP TABLE IF EXISTS item_options;

DROP TRIGGER IF EXISTS items_updated_at ON items;
DROP TABLE IF EXISTS items;

DROP TRIGGER IF EXISTS menu_categories_updated_at ON menu_categories;
DROP TABLE IF EXISTS menu_categories;

DROP TYPE IF EXISTS spice_level;
DROP TYPE IF EXISTS item_type;