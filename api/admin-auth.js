import {
  createAdminToken,
  verifyAdminRequest,
  verifyPassword,
} from './_lib/leadsStore.js';
import { checkRateLimit } from './_lib/security.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const ok = verifyAdminRequest(req);
    return res.status(ok ? 200 : 401).json({ authenticated: ok });
  }

  if (req.method === 'POST') {
    const rl = checkRateLimit(req, {
      key: 'admin-auth',
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rl.allowed) {
      res.setHeader('Retry-After', String(rl.retryAfterSec));
      return res.status(429).json({
        error: `Too many login attempts. Please wait ${rl.retryAfterSec}s before trying again.`,
      });
    }

    if (!process.env.ADMIN_PASSWORD) {
      return res.status(500).json({
        error: 'ADMIN_PASSWORD is not configured on the server.',
      });
    }

    let body = {};
    try {
      body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    } catch {
      return res.status(400).json({ error: 'Invalid request body.' });
    }

    if (!verifyPassword(body.password)) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    return res.status(200).json({ token: createAdminToken() });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}

