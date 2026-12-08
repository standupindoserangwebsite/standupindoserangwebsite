ALTER TABLE open_mics
  ADD COLUMN IF NOT EXISTS maps_url text;

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS maps_url text;

UPDATE site_settings
SET
  whatsapp_admin = '',
  instagram_url = 'https://www.instagram.com/standupindo_srg/',
  tiktok_url = 'https://www.tiktok.com/@standupindo_serang',
  youtube_url = 'https://www.youtube.com/@standupindoserang',
  address = 'Kota Serang, Banten'
WHERE id = 1;