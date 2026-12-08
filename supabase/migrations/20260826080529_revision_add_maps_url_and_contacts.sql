/*
# Revision: Add maps_url + update contact info

## Overview
1. Adds `maps_url` text column to `open_mics` and `events` tables for clickable
   location links (Google Maps / native Maps app). Nullable — old rows simply
   have no map link until an admin fills it in.
2. Sets the confirmed public social links for Standupindo Serang. WhatsApp
   remains blank until the community confirms its contact number.

## Security
- No RLS / policy changes. Existing policies cover the new nullable column
  (SELECT is already public for published rows; authenticated admin has full
  CRUD via the existing `admin_all_*` FOR ALL policies).
*/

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
