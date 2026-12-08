ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS about_story_title text,
  ADD COLUMN IF NOT EXISTS about_story_tagline text,
  ADD COLUMN IF NOT EXISTS about_story text;

UPDATE public.site_settings
SET
  about_story_title = COALESCE(about_story_title, 'Serang dengan Tawa'),
  about_story_tagline = COALESCE(about_story_tagline, 'Komedi sebagai ruang untuk berkarya, belajar, dan saling terhubung.'),
  about_story = COALESCE(
    about_story,
    'Orang-orang yang percaya bahwa komedi bisa menjadi ruang untuk berkarya, belajar, dan saling terhubung.

Perjalanan ini menjadi fondasi bagi Standupindo Serang untuk terus menjaga api stand-up comedy dan melahirkan generasi komika berikutnya.'
  )
WHERE id = 1;
