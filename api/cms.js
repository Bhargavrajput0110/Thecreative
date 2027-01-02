import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import {
  getR2Client,
  getR2Config,
  verifyAdminRequest,
} from './_lib/leadsStore.js';

const CMS_KEY = '_private/cms/site-config.json';

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export default async function handler(req, res) {
  try {
    const client = getR2Client();
    const { bucket } = getR2Config();

    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
      try {
        const obj = await client.send(
          new GetObjectCommand({ Bucket: bucket, Key: CMS_KEY })
        );
        const text = await obj.Body.transformToString('utf8');
        return res.status(200).json({ config: JSON.parse(text) });
      } catch {
        return res.status(200).json({ config: null });
      }
    }

    res.setHeader('Cache-Control', 'no-store');
    if (!verifyAdminRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    if (req.method === 'PUT') {
      const body = parseBody(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ error: 'Invalid CMS payload.' });
      }

      const config = {
        ...body,
        updatedAt: new Date().toISOString(),
      };
      const serialized = JSON.stringify(config);
      if (Buffer.byteLength(serialized, 'utf8') > 512 * 1024) {
        return res.status(413).json({ error: 'CMS configuration exceeds 512KB limit.' });
      }

      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: CMS_KEY,
          Body: serialized,
          ContentType: 'application/json',
          CacheControl: 'no-store',
        })
      );

      return res.status(200).json({ config });
    }

    if (req.method === 'DELETE') {
      await client.send(
        new DeleteObjectCommand({ Bucket: bucket, Key: CMS_KEY })
      );
      return res.status(200).json({ reset: true });
    }

    res.setHeader('Allow', 'GET, PUT, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('[api/cms]', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'CMS error.',
    });
  }
}

