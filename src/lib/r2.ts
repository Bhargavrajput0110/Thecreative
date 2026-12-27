export const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || '').replace(/\/$/, '');

export const isR2Configured = Boolean(R2_PUBLIC_URL);

/** Bump when re-uploading optimized replacements for immutable-cached R2 keys. */
const ASSET_VERSION = '2';

/**
 * Resolves a Cloudflare R2 object key to its full public URL.
 * Falls back to `fallbackUrl` when `VITE_R2_PUBLIC_URL` is not configured.
 */
export function resolveR2Asset(r2Key: string, fallbackUrl = ''): string {
  if (!r2Key) return fallbackUrl;
  if (
    r2Key.startsWith('http://') ||
    r2Key.startsWith('https://') ||
    r2Key.startsWith('/')
  ) {
    return r2Key;
  }
  if (!R2_PUBLIC_URL) return fallbackUrl;
  const cleanKey = r2Key.replace(/^\//, '');
  return `${R2_PUBLIC_URL}/${cleanKey}?v=${ASSET_VERSION}`;
}

export const SHOWREEL_R2_KEY = 'showreel/agency-reel.mp4';

