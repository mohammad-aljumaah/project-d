CREATE TYPE company_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');

CREATE TABLE companies
(
    id               UUID PRIMARY KEY        DEFAULT gen_random_uuid(),
    name             TEXT           NOT NULL,
    legal_name       TEXT           NOT NULL UNIQUE,
    description      TEXT,
    logo_url         TEXT,
    website_url      TEXT,
    social_urls      JSONB,
    contact_email    TEXT           NOT NULL,
    contact_phone    TEXT           NOT NULL,
    status           company_status NOT NULL DEFAULT 'pending',
    rejection_reason TEXT,
    reviewed_at      TIMESTAMPTZ,
    created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE cuisines
(
    id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE company_cuisines
(
    company_id UUID NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
    cuisine_id UUID NOT NULL REFERENCES cuisines (id) ON DELETE CASCADE,
    PRIMARY KEY (company_id, cuisine_id)
);

CREATE INDEX idx_companies_status ON companies (status);
CREATE INDEX idx_company_cuisines_cuisine_id ON company_cuisines (cuisine_id);

CREATE TRIGGER companies_updated_at
    BEFORE UPDATE
    ON companies
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();