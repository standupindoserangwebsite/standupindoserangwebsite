const DEFAULT_SITE_NAME = 'Standupindo Serang';
const DEFAULT_DESCRIPTION = 'Komunitas stand up comedy di Kota Serang, Banten.';
const DEFAULT_IMAGE = '/assets/images/og-standupindo-serang.png';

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
  const protocol = String(request.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const host = String(request.headers['x-forwarded-host'] || request.headers.host || 'localhost').split(',')[0].trim();
  const origin = `${protocol}://${host}`;
  let settings = null;

  if (process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY) {
    try {
      const query = new URLSearchParams({
        select: 'site_name,logo_url,short_description',
        id: 'eq.1',
        limit: '1',
      });
      const result = await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/site_settings?${query}`, {
        headers: {
          apikey: process.env.VITE_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${process.env.VITE_SUPABASE_ANON_KEY}`,
          Accept: 'application/json',
        },
      });
      if (!result.ok) throw new Error(`Supabase returned ${result.status}`);
      const rows = await result.json();
      settings = Array.isArray(rows) ? rows[0] ?? null : null;
    } catch (error) {
      console.error('Failed to load site share preview settings.', error);
    }
  }

  const siteName = settings?.site_name || DEFAULT_SITE_NAME;
  const description = String(settings?.short_description || DEFAULT_DESCRIPTION)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
  let imageUrl = new URL(DEFAULT_IMAGE, origin).toString();
  if (settings?.logo_url) {
    try {
      const configuredImage = new URL(settings.logo_url, origin);
      if (configuredImage.protocol === 'https:' || configuredImage.protocol === 'http:') {
        imageUrl = configuredImage.toString();
      }
    } catch (error) {
      console.error('Invalid site logo URL for share preview.', error);
    }
  }
  const canonicalUrl = new URL('/', origin).toString();

  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  response.status(200).send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(siteName)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${escapeHtml(siteName)}">
    <meta property="og:title" content="${escapeHtml(siteName)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
    <meta property="og:image" content="${escapeHtml(imageUrl)}">
    <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}">
    <meta property="og:image:alt" content="Logo ${escapeHtml(siteName)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(siteName)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
  </head>
  <body><a href="${escapeHtml(canonicalUrl)}">${escapeHtml(siteName)}</a></body>
</html>`);
}
