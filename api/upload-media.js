import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  getR2Client,
  getR2Config,
  verifyAdminRequest,
} from './_lib/leadsStore.js';
import { validateUploadFile } from './_lib/security.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_DIRECT_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB hard cap

function sanitizeSegment(str, fallback = 'file') {
  const cleaned = String(str || fallback)
    .toLowerCase()
    .replace(/\.\.+/g, '-')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

async function readRawBody(req, maxBytes = MAX_DIRECT_UPLOAD_BYTES) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('FILE_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  try {
    const client = getR2Client();
    const { bucket } = getR2Config();
    const publicBase = (process.env.VITE_R2_PUBLIC_URL || '').replace(/\/$/, '');

    // Presigned URL for large videos (> 4MB, requires R2 bucket CORS)
    if (req.method === 'GET') {
      const folder = sanitizeSegment(req.query?.folder, 'general');
      const fileName = sanitizeSegment(req.query?.name, 'media.mp4');
      const rawType = String(req.query?.type || '');
      const check = validateUploadFile(fileName, rawType);
      if (!check.ok) {
        return res.status(400).json({ error: check.error });
      }
      const r2Key = `cms-media/${folder}/${Date.now()}-${fileName}`;

      const uploadUrl = await getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: bucket,
          Key: r2Key,
          ContentType: check.normalizedType,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
        { expiresIn: 300 }
      );

      return res.status(200).json({
        uploadUrl,
        r2Key,
        url: publicBase ? `${publicBase}/${r2Key}` : r2Key,
      });
    }

    // Direct server-proxied upload (works immediately with zero R2 CORS setup, up to 5MB)
    if (req.method === 'POST') {
      const folder = sanitizeSegment(req.headers['x-folder'], 'general');
      const fileName = sanitizeSegment(req.headers['x-file-name'], 'media.jpg');
      const rawType = String(
        req.headers['x-content-type'] || req.headers['content-type'] || ''
      );
      const check = validateUploadFile(fileName, rawType);
      if (!check.ok) {
        return res.status(400).json({ error: check.error });
      }

      let buffer;
      try {
        buffer = await readRawBody(req, MAX_DIRECT_UPLOAD_BYTES);
      } catch (e) {
        if (e instanceof Error && e.message === 'FILE_TOO_LARGE') {
          return res.status(413).json({
            error: 'File exceeds the 5MB direct upload limit.',
          });
        }
        throw e;
      }
      if (!buffer || buffer.length === 0) {
        return res.status(400).json({ error: 'Empty file upload.' });
      }

      const r2Key = `cms-media/${folder}/${Date.now()}-${fileName}`;
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: r2Key,
          Body: buffer,
          ContentType: check.normalizedType,
          CacheControl: 'public, max-age=31536000, immutable',
        })
      );

      return res.status(201).json({
        r2Key,
        url: publicBase ? `${publicBase}/${r2Key}` : r2Key,
        size: buffer.length,
      });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('[api/upload-media]', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Upload failed.',
    });
  }
}

