/**
 * Shared security helpers for Vercel serverless API routes:
 * - In-memory sliding-window IP rate limiter (best-effort per warm isolate)
 * - Strict MIME allowlist for safe R2 media uploads (blocks SVG/HTML XSS)
 * - Safe HTTP(S) URL sanitizer
 */

const rateBuckets = new Map();

export function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(req, { key, limit, windowMs }) {
  const now = Date.now();
  const ip = getClientIp(req);
  const bucketKey = `${key}:${ip}`;

  let hits = rateBuckets.get(bucketKey) || [];
  hits = hits.filter((ts) => now - ts < windowMs);

  if (hits.length >= limit) {
    const oldest = hits[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(bucketKey, hits);
    return { allowed: false, retryAfterSec };
  }

  hits.push(now);
  rateBuckets.set(bucketKey, hits);

  // Prevent unbounded memory growth on long-lived warm instances
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.length === 0 || now - v[v.length - 1] > windowMs) {
        rateBuckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.gif',
  '.mp4',
  '.webm',
  '.mov',
]);

export function validateUploadFile(fileName, contentType) {
  const normalizedType = String(contentType || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  const extMatch = String(fileName || '').toLowerCase().match(/(\.[a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : '';

  if (!ALLOWED_UPLOAD_MIME_TYPES.has(normalizedType)) {
    return {
      ok: false,
      error: `Unsupported file type "${normalizedType || 'unknown'}". Allowed: JPG, PNG, WebP, AVIF, GIF, MP4, WebM, MOV.`,
    };
  }
  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: `Unsupported file extension "${ext || 'none'}". Allowed: .jpg, .png, .webp, .avif, .gif, .mp4, .webm, .mov.`,
    };
  }
  return { ok: true, normalizedType };
}

export function sanitizePublicUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.href;
  } catch {
    return '';
  }
}

