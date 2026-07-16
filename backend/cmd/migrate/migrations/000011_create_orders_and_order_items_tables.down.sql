ALTER TABLE voucher_redemptions
    DROP CONSTRAINT IF EXISTS fk_voucher_redemptions_order;

DROP TABLE IF EXISTS order_items;

DROP TRIGGER IF EXISTS orders_updated_at ON orders;
DROP TABLE IF EXISTS orders;

DROP TYPE IF EXISTS order_status;