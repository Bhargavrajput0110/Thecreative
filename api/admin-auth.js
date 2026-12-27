import {
  createAdminToken,
  verifyAdminRequest,
  verifyPassword,
} from './_lib/leadsStore.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const ok = verifyAdminRequest(req);
    return res.status(ok ? 200 : 401).json({ authenticated: ok });
  }

  if (req.method === 'POST') {
    if (!process.env.ADMIN_PASSWORD) {
      return res.status(500).json({
        error: 'ADMIN_PASSWORD is not configured on the server.',
      });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    if (!verifyPassword(body.password)) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    return res.status(200).json({ token: createAdminToken() });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}

