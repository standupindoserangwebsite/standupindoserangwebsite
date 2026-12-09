export function publicSiteUrl(requestOrigin?: string | null): string {
  if (requestOrigin) {
    try {
      const requestUrl = new URL(requestOrigin);
      if (requestUrl.origin !== requestOrigin.replace(/\/$/, '')
        || requestUrl.username || requestUrl.password
        || !['https:', 'http:'].includes(requestUrl.protocol)) {
        throw new Error('Origin request tidak valid.');
      }

      if (requestUrl.hostname === 'standupindoserang.com' || requestUrl.hostname === 'www.standupindoserang.com') {
        return 'https://standupindoserang.com';
      }
      if (requestUrl.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(requestUrl.hostname)) {
        return requestUrl.origin;
      }
    } catch {
      // Fall back to the configured site URL when the request Origin is invalid.
    }
  }

  const configuredUrl = Deno.env.get('PUBLIC_SITE_URL')?.trim();
  if (!configuredUrl) throw new Error('PUBLIC_SITE_URL belum dikonfigurasi.');

  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) {
    throw new Error('PUBLIC_SITE_URL harus menggunakan HTTPS.');
  }
  if (url.pathname !== '/' || url.username || url.password || url.search || url.hash) {
    throw new Error('PUBLIC_SITE_URL hanya boleh berisi URL dasar website.');
  }

  if (url.hostname === 'www.standupindoserang.com') return 'https://standupindoserang.com';

  return url.origin;
}
