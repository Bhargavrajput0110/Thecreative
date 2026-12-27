import crypto from 'node:crypto';
import {
  LEAD_STATUSES,
  deleteLeadById,
  getLeadById,
  listLeads,
  saveLead,
  verifyAdminRequest,
} from './_lib/leadsStore.js';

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

function sanitizeText(val, max = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    // Public lead submission (from website ContactDrawer)
    if (req.method === 'POST') {
      const body = parseBody(req);
      const name = sanitizeText(body.name, 120);
      const brand = sanitizeText(body.brand, 140);
      const contact = sanitizeText(body.contact, 160);
      const vertical = sanitizeText(body.vertical, 80) || 'Cafe / Restrocafe';
      const message = sanitizeText(body.message, 2000);
      const services = Array.isArray(body.services)
        ? body.services.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 8)
        : ['Digital Marketing'];

      if (!name || !brand || !contact) {
        return res.status(400).json({
          error: 'Name, Brand, and Email/Phone are required.',
        });
      }

      const now = new Date().toISOString();
      const lead = {
        id: `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        name,
        brand,
        contact,
        vertical,
        services: services.length > 0 ? services : ['Digital Marketing'],
        message,
        status: 'New',
        notes: '',
        estimatedValue: '',
        source: sanitizeText(body.source, 80) || 'Website Brief',
        createdAt: now,
        updatedAt: now,
      };

      await saveLead(lead);
      return res.status(201).json({ lead });
    }

    // All read/update/delete routes require Admin authentication
    if (!verifyAdminRequest(req)) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    if (req.method === 'GET') {
      const leads = await listLeads();
      return res.status(200).json({ leads });
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const id = sanitizeText(body.id, 80);
      if (!id || !/^[a-zA-Z0-9-]+$/.test(id)) {
        return res.status(400).json({ error: 'Valid lead id is required.' });
      }

      const existing = await getLeadById(id);
      if (!existing) {
        return res.status(404).json({ error: 'Lead not found.' });
      }

      const nextStatus =
        typeof body.status === 'string' && LEAD_STATUSES.includes(body.status)
          ? body.status
          : existing.status;

      const updated = {
        ...existing,
        status: nextStatus,
        notes:
          typeof body.notes === 'string'
            ? sanitizeText(body.notes, 4000)
            : existing.notes || '',
        estimatedValue:
          typeof body.estimatedValue === 'string'
            ? sanitizeText(body.estimatedValue, 60)
            : existing.estimatedValue || '',
        updatedAt: new Date().toISOString(),
      };

      await saveLead(updated);
      return res.status(200).json({ lead: updated });
    }

    if (req.method === 'DELETE') {
      const id = sanitizeText(req.query?.id || parseBody(req).id, 80);
      if (!id || !/^[a-zA-Z0-9-]+$/.test(id)) {
        return res.status(400).json({ error: 'Valid lead id is required.' });
      }

      await deleteLeadById(id);
      return res.status(200).json({ deleted: id });
    }

    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('[api/leads]', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Internal server error.',
    });
  }
}

