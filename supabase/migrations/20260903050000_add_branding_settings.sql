ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS site_name text NOT NULL DEFAULT 'Standupindo Serang',
  ADD COLUMN IF NOT EXISTS site_short_name text NOT NULL DEFAULT 'STANDUPINDO SERANG',
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS brand_primary text NOT NULL DEFAULT '#D62828',
  ADD COLUMN IF NOT EXISTS brand_hover text NOT NULL DEFAULT '#6B1F2A',
  ADD COLUMN IF NOT EXISTS brand_accent text NOT NULL DEFAULT '#FFC72C';

UPDATE site_settings
SET
  site_name = COALESCE(NULLIF(site_name, ''), 'Standupindo Serang'),
  site_short_name = COALESCE(NULLIF(site_short_name, ''), 'STANDUPINDO SERANG'),
  logo_url = COALESCE(NULLIF(logo_url, ''), '/assets/images/Standupindo%20Serang%20Logo.png'),
  brand_primary = COALESCE(NULLIF(brand_primary, ''), '#D62828'),
  brand_hover = COALESCE(NULLIF(brand_hover, ''), '#6B1F2A'),
  brand_accent = COALESCE(NULLIF(brand_accent, ''), '#FFC72C')
WHERE id = 1;
