import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  getR2Client,
  getR2Config,
  verifyAdminRequest,
} from './_lib/leadsStore.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

function sanitizeSegment(str, fallback = 'file') {
  const cleaned = String(str || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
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
      const contentType = String(req.query?.type || 'application/octet-stream');
      const r2Key = `cms-media/${folder}/${Date.now()}-${fileName}`;

      const uploadUrl = await getSignedUrl(
        client,
        new PutObjectCommand({
          Bucket: bucket,
          Key: r2Key,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
        { expiresIn: 600 }
      );

      return res.status(200).json({
        uploadUrl,
        r2Key,
        url: publicBase ? `${publicBase}/${r2Key}` : r2Key,
      });
    }

    // Direct server-proxied upload (works immediately with zero R2 CORS setup, up to ~4.2MB)
    if (req.method === 'POST') {
      const folder = sanitizeSegment(req.headers['x-folder'], 'general');
      const fileName = sanitizeSegment(req.headers['x-file-name'], 'media.jpg');
      const contentType = String(
        req.headers['x-content-type'] ||
          req.headers['content-type'] ||
          'application/octet-stream'
      );

      const buffer = await readRawBody(req);
      if (!buffer || buffer.length === 0) {
        return res.status(400).json({ error: 'Empty file upload.' });
      }

      const r2Key = `cms-media/${folder}/${Date.now()}-${fileName}`;
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: r2Key,
          Body: buffer,
          ContentType: contentType,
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

