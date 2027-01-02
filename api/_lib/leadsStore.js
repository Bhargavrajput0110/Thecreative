import crypto from 'node:crypto';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

export const LEAD_STATUSES = ['New', 'Contacted', 'Proposal', 'Won', 'Lost'];
const LEADS_PREFIX = '_private/leads/';

let cachedClient = null;

export function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error('R2 credentials are not configured on the server.');
  }

  return { accountId, accessKeyId, secretAccessKey, bucket };
}

export function getR2Client() {
  if (cachedClient) return cachedClient;
  const { accountId, accessKeyId, secretAccessKey } = getR2Config();
  cachedClient = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
  return cachedClient;
}

function getSigningSecret() {
  const secret = process.env.ADMIN_TOKEN_SECRET || process.env.ADMIN_PASSWORD;
  if (!secret) {
    throw new Error('ADMIN_PASSWORD or ADMIN_TOKEN_SECRET must be configured.');
  }
  return secret;
}

export function verifyPassword(input) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || typeof input !== 'string') return false;
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createAdminToken() {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminRequest(req) {
  const header = req.headers?.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;

  const parts = match[1].split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export async function saveLead(lead) {
  const client = getR2Client();
  const { bucket } = getR2Config();
  const key = `${LEADS_PREFIX}${lead.id}.json`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: JSON.stringify(lead),
      ContentType: 'application/json',
      CacheControl: 'no-store',
    })
  );
  return lead;
}

export async function getLeadById(id) {
  const client = getR2Client();
  const { bucket } = getR2Config();
  const key = `${LEADS_PREFIX}${id}.json`;

  try {
    const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const text = await res.Body.transformToString('utf8');
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function listLeads() {
  const client = getR2Client();
  const { bucket } = getR2Config();

  const keys = [];
  let continuationToken;
  do {
    const res = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: LEADS_PREFIX,
        ContinuationToken: continuationToken,
      })
    );
    for (const item of res.Contents || []) {
      if (item.Key && item.Key.endsWith('.json')) {
        keys.push(item.Key);
      }
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  if (keys.length === 0) return [];

  const leads = await Promise.all(
    keys.map(async (key) => {
      try {
        const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        const text = await res.Body.transformToString('utf8');
        return JSON.parse(text);
      } catch {
        return null;
      }
    })
  );

  return leads
    .filter(Boolean)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function deleteLeadById(id) {
  const client = getR2Client();
  const { bucket } = getR2Config();
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: `${LEADS_PREFIX}${id}.json`,
    })
  );
}

