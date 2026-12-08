export function publicSiteUrl(): string {
  const configuredUrl = Deno.env.get('PUBLIC_SITE_URL')?.trim();
  if (!configuredUrl) throw new Error('PUBLIC_SITE_URL belum dikonfigurasi.');

  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) {
    throw new Error('PUBLIC_SITE_URL harus menggunakan HTTPS.');
  }
  if (url.pathname !== '/' || url.username || url.password || url.search || url.hash) {
    throw new Error('PUBLIC_SITE_URL hanya boleh berisi URL dasar website.');
  }

  return url.origin;
}
