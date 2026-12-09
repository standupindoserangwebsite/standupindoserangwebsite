const DEFAULT_IMAGE = '/assets/images/og-standupindo-serang.png?v=1';
let siteLogo = DEFAULT_IMAGE;

type PageMetadata = {
  path: string;
  title: string;
  description: string;
  image?: string | null;
  siteName?: string;
};

function setMeta(attribute: 'name' | 'property', key: string, value: string) {
  let element = document.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = value;
}

export function seoDescription(value: string | null | undefined, fallback: string): string {
  const plainText = (value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/!??\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_~`#>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const description = plainText || fallback;
  if (description.length <= 160) return description;
  const shortened = description.slice(0, 157);
  const lastSpace = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, lastSpace > 100 ? lastSpace : 157).trimEnd()}...`;
}

export function setSiteLogo(image: string | null | undefined) {
  const previousLogo = siteLogo;
  siteLogo = image || DEFAULT_IMAGE;
  const imageUrl = new URL(siteLogo, window.location.origin).toString();
  const previousImageUrl = new URL(previousLogo, window.location.origin).toString();

  for (const id of ['app-icon', 'app-touch-icon']) {
    const icon = document.getElementById(id) as HTMLLinkElement | null;
    if (icon) icon.href = imageUrl;
  }

  for (const selector of ['meta[property="og:image"]', 'meta[property="og:image:secure_url"]', 'meta[name="twitter:image"]']) {
    const meta = document.querySelector(selector) as HTMLMetaElement | null;
    if (!meta) continue;
    const currentImage = new URL(meta.content, window.location.origin).toString();
    if (currentImage === previousImageUrl || currentImage.includes('/assets/images/og-standupindo-serang.png')) {
      meta.content = imageUrl;
    }
  }
}

export function setPageMetadata({ path, title, description, image, siteName = 'Standupindo Serang' }: PageMetadata) {
  const canonicalPath = path.startsWith('/') ? path : '/';
  const canonicalUrl = new URL(canonicalPath, window.location.origin).toString();
  const imageUrl = new URL(image || siteLogo, window.location.origin).toString();
  document.title = title;

  setMeta('name', 'description', description);
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', siteName);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', imageUrl);
  setMeta('property', 'og:image:secure_url', imageUrl);
  setMeta('property', 'og:image:alt', title);
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', imageUrl);
}

export function clearPageMetadata() {
  document.querySelector('link[rel="canonical"]')?.remove();
  document.querySelector('meta[name="description"]')?.remove();
  document.querySelector('meta[property="og:title"]')?.remove();
  document.querySelector('meta[property="og:description"]')?.remove();
  document.querySelector('meta[property="og:url"]')?.remove();
  document.querySelector('meta[name="twitter:title"]')?.remove();
  document.querySelector('meta[name="twitter:description"]')?.remove();
}