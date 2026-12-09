const SITE_NAME = 'Standupindo Serang';
const DEFAULT_IMAGE = '/assets/images/Standupindo%20Serang%20Logo.png';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

export default async function handler(request, response) {
  const slugValue = request.query?.slug;
  const slug = Array.isArray(slugValue) ? slugValue[0] : slugValue;
  if (typeof slug !== 'string' || !slug) {
    response.status(400).send('Slug Komika tidak valid.');
    return;
  }

  const protocol = String(request.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const host = String(request.headers['x-forwarded-host'] || request.headers.host || 'localhost').split(',')[0].trim();
  const origin = `${protocol}://${host}`;
  const canonicalUrl = new URL(`/komika/${encodeURIComponent(slug)}`, origin).toString();
  let profile = null;
  let siteSettings = null;

  if (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY) {
    try {
      const profileQuery = new URLSearchParams({
        select: 'stage_name,bio,photo_card,photo',
        slug: `eq.${slug}`,
        published: 'eq.true',
        status: 'eq.active',
        limit: '1',
      });
      const settingsQuery = new URLSearchParams({
        select: 'site_name,logo_url',
        id: 'eq.1',
        limit: '1',
      });
      const headers = {
        apikey: process.env.VITE_SUPABASE_ANON_KEY,
        Authorization: `Bearer ${process.env.VITE_SUPABASE_ANON_KEY}`,
        Accept: 'application/json',
      };
      const [profileResult, settingsResult] = await Promise.all([
        fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/komika?${profileQuery}`, { headers }),
        fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/site_settings?${settingsQuery}`, { headers }),
      ]);
      if (!profileResult.ok) throw new Error(`Supabase returned ${profileResult.status} for Komika profile`);
      if (!settingsResult.ok) throw new Error(`Supabase returned ${settingsResult.status} for site settings`);
      const profiles = await profileResult.json();
      const settings = await settingsResult.json();
      profile = Array.isArray(profiles) ? profiles[0] ?? null : null;
      siteSettings = Array.isArray(settings) ? settings[0] ?? null : null;
    } catch (error) {
      console.error('Failed to load Komika share preview.', error);
    }
  }

  const siteName = siteSettings?.site_name || SITE_NAME;
  const stageName = profile?.stage_name || 'Komika';
  const imageSource = profile?.photo_card || profile?.photo || siteSettings?.logo_url || DEFAULT_IMAGE;
  let imageUrl = new URL(DEFAULT_IMAGE, origin).toString();
  try {
    const candidateImageUrl = new URL(imageSource, origin);
    if (candidateImageUrl.protocol === 'https:' || candidateImageUrl.protocol === 'http:') {
      imageUrl = candidateImageUrl.toString();
    }
  } catch (error) {
    console.error('Invalid Komika share image URL.', error);
  }
  const description = String(profile?.bio || `Kenali ${stageName}, komika dari ${siteName}.`).replace(/\s+/g, ' ').slice(0, 300);
  const title = `${stageName} — ${siteName}`;

  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  response.status(200).send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
    <meta property="og:type" content="profile">
    <meta property="og:site_name" content="${escapeHtml(siteName)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:image" content="${escapeHtml(imageUrl)}">
    <meta property="og:image:alt" content="Foto ${escapeHtml(stageName)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
  </head>
  <body><a href="${escapeHtml(canonicalUrl)}">Lihat profil ${escapeHtml(stageName)}</a></body>
</html>`);
}