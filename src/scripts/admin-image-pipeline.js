/**
 * Choice Mobile Admin Automatic Image Processing & WebP Pipeline
 * Validates uploaded files (type, magic bytes, dimensions, max size),
 * preserves orientation & transparency, converts to optimized WebP + responsive
 * 480w and 160w thumbnails, deduplicates by fingerprint, and records metadata.
 */

const MEDIA_CACHE_KEY = 'cm-admin-webp-assets-v1';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MIN_DIMENSION = 120;
const MAX_DIMENSION = 4096;
const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

function readMagicFormat(bytes) {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'image/webp';
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return 'image/gif';
  return null;
}

async function computeFingerprint(buffer, file) {
  if (globalThis.crypto?.subtle) {
    const hashBuf = await crypto.subtle.digest('SHA-256', buffer);
    return [...new Uint8Array(hashBuf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${file.size}-${file.lastModified || 0}`;
}

function encodeCanvasWebP(bitmap, targetW, targetH, quality) {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { alpha: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/webp', quality);
}

function dataUrlByteSize(dataUrl) {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.floor((base64.length * 3) / 4);
}

export function loadProcessedAssetRegistry() {
  try {
    const raw = localStorage.getItem(MEDIA_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProcessedAsset(entry) {
  try {
    const reg = loadProcessedAssetRegistry();
    reg[entry.fingerprint] = entry;
    // Keep up to 12 recent processed uploads in localStorage to stay well below 5MB quota
    const keys = Object.keys(reg);
    if (keys.length > 12) {
      keys.sort((a, b) => (reg[a].createdAt || 0) - (reg[b].createdAt || 0));
      for (const oldKey of keys.slice(0, keys.length - 12)) {
        delete reg[oldKey];
      }
    }
    localStorage.setItem(MEDIA_CACHE_KEY, JSON.stringify(reg));
  } catch {
    /* Ignore localStorage quota limits; asset still works in memory */
  }
}

/**
 * Validates, converts, and generates WebP responsive derivatives for an admin upload.
 */
export async function processAdminImageUpload(file) {
  if (!file) throw new Error('No file selected.');
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error('Unsupported file type. Upload PNG, JPG, WebP, or GIF only (SVGs blocked for security).');
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error(`File size must be under ${(MAX_UPLOAD_BYTES / 1048576).toFixed(0)} MB.`);
  }

  const buffer = await file.arrayBuffer();
  const headerBytes = new Uint8Array(buffer.slice(0, 16));
  const detectedMime = readMagicFormat(headerBytes);
  if (!detectedMime) {
    throw new Error('Invalid image header — file content does not match a valid PNG/JPG/WebP/GIF image.');
  }

  const fingerprint = await computeFingerprint(buffer, file);
  const registry = loadProcessedAssetRegistry();
  if (registry[fingerprint]) {
    return { ...registry[fingerprint], deduplicated: true };
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(new Blob([buffer], { type: detectedMime }), { imageOrientation: 'from-image' });
  } catch {
    throw new Error('Could not decode image pixels.');
  }

  const origW = bitmap.width;
  const origH = bitmap.height;
  if (origW < MIN_DIMENSION || origH < MIN_DIMENSION) {
    bitmap.close?.();
    throw new Error(`Image too small (${origW}×${origH}). Minimum is ${MIN_DIMENSION}×${MIN_DIMENSION}px.`);
  }
  if (origW > MAX_DIMENSION || origH > MAX_DIMENSION) {
    bitmap.close?.();
    throw new Error(`Image too large (${origW}×${origH}). Maximum is ${MAX_DIMENSION}×${MAX_DIMENSION}px.`);
  }

  const scaleMain = Math.min(1, 1200 / Math.max(origW, origH));
  const mainW = Math.round(origW * scaleMain);
  const mainH = Math.round(origH * scaleMain);
  const mainWebp = encodeCanvasWebP(bitmap, mainW, mainH, 0.85);

  const scale480 = Math.min(1, 480 / origW);
  const w480 = Math.round(origW * scale480);
  const h480 = Math.round(origH * scale480);
  const responsive480 = encodeCanvasWebP(bitmap, w480, h480, 0.8);

  const scale160 = Math.min(1, 160 / origW);
  const w160 = Math.round(origW * scale160);
  const h160 = Math.round(origH * scale160);
  const thumb160 = encodeCanvasWebP(bitmap, w160, h160, 0.76);

  bitmap.close?.();

  const webpBytes = dataUrlByteSize(mainWebp);
  const savingsPct = Number((((file.size - webpBytes) / file.size) * 100).toFixed(1));
  const cleanBase = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase() || 'upload';

  const entry = {
    fingerprint,
    versionedName: `${cleanBase}-${fingerprint}.webp`,
    originalName: file.name,
    detectedMime,
    originalWidth: origW,
    originalHeight: origH,
    width: mainW,
    height: mainH,
    originalBytes: file.size,
    webpBytes,
    savingsPct,
    mainWebp,
    responsive480,
    thumb160,
    createdAt: Date.now(),
    deduplicated: false,
  };

  saveProcessedAsset(entry);
  return entry;
}
