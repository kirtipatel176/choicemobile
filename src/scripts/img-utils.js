/**
 * Choice Mobile Responsive Image & Fallback Utilities
 * Emits verified -320.webp / -480.webp / -768.webp srcset attributes
 * and attaches safe decoding/lazy-loading attributes.
 */

const NO_VARIANT_FILES = new Set([
  'charger-45w.webp',
  'compare.webp',
  'magnetic-mobile.webp',
  'category-ac.webp',
  'category-tv.webp',
]);

const HAS_768_VARIANT = new Set([
  '2a-detail.webp',
  'airpods-pro.webp',
  'apple-watch.webp',
  'earbuds-studio.webp',
  'eyewear-studio.webp',
  'fitbit-edge-studio.webp',
  'magnetic-desktop.webp',
  'pro-detail.webp',
  'smart-speaker-studio.webp',
  'smart-tag-studio.webp',
  'tracker-studio.webp',
  'tv-streamer-studio.webp',
  'watch-studio.webp',
  'ac-hero.webp',
  'tv-hero.webp',
  'phones-hero-banner.webp',
  'phones-hero-lineup.webp',
]);

export function normalizeAssetUrl(src) {
  if (!src || typeof src !== 'string') return src || '';
  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) return src;
  if (src.includes('/assets/images/') || src.includes('/assets/videos/clients/')) {
    return src.replace(/\.(png|jpe?g)(\?.*)?$/i, '.webp$2');
  }
  return src;
}

export function buildResponsiveSrcSet(src) {
  const clean = normalizeAssetUrl(src);
  if (!clean || clean.startsWith('data:') || !clean.endsWith('.webp')) return '';
  if (
    !clean.includes('/assets/images/phones/') &&
    !clean.includes('/assets/images/accessories/') &&
    !clean.includes('/assets/images/appliances/') &&
    !clean.includes('/assets/images/banners/')
  ) {
    return '';
  }
  const base = clean.slice(0, -5);
  const file = clean.split('/').pop();
  if (NO_VARIANT_FILES.has(file)) return '';

  const parts = [`${base}-320.webp 320w`, `${base}-480.webp 480w`];
  if (clean.includes('/assets/images/phones/') || HAS_768_VARIANT.has(file)) {
    parts.push(`${base}-768.webp 768w`);
    parts.push(`${clean} 1000w`);
  } else {
    parts.push(`${clean} 760w`);
  }
  return parts.join(', ');
}

export function responsiveImgAttrs(src, sizes = '(max-width: 639px) 44vw, 280px', eager = false) {
  const clean = normalizeAssetUrl(src);
  const srcset = buildResponsiveSrcSet(clean);
  const loading = eager ? 'eager' : 'lazy';
  const priority = eager ? ' fetchpriority="high"' : '';
  const srcsetAttr = srcset ? ` srcset="${srcset}" sizes="${sizes}"` : '';
  return `src="${clean}"${srcsetAttr} loading="${loading}" decoding="async"${priority}`;
}
