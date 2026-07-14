DROP TABLE IF EXISTS voucher_redemptions;
DROP TABLE IF EXISTS voucher_branches;

DROP TRIGGER IF EXISTS vouchers_updated_at ON vouchers;
DROP TABLE IF EXISTS vouchers;

DROP TYPE IF EXISTS discount_type;
DROP TYPE IF EXISTS voucher_scope;