import {
  getLeadById,
  saveLead,
  verifyAdminRequest,
} from './_lib/leadsStore.js';
import { generateAiPitch } from './_lib/leadIntelligence.js';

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
  res.setHeader('Cache-Control', 'no-store');

  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const body = parseBody(req);
    let lead = body.lead || null;

    if (!lead && body.leadId) {
      lead = await getLeadById(String(body.leadId));
    }

    if (!lead || !lead.brand) {
      return res.status(400).json({ error: 'Valid lead or leadId is required.' });
    }

    const pitch = await generateAiPitch(lead);

    // Log AI pitch generation in CRM activity timeline if lead exists in R2
    if (lead.id) {
      const existing = await getLeadById(lead.id);
      if (existing) {
        const activities = Array.isArray(existing.activities)
          ? existing.activities
          : [];
        const updated = {
          ...existing,
          activities: [
            {
              at: new Date().toISOString(),
              type: 'ai',
              text: `Generated AI outreach pitch (${pitch.engine})`,
            },
            ...activities,
          ].slice(0, 20),
          updatedAt: new Date().toISOString(),
        };
        await saveLead(updated);
      }
    }

    return res.status(200).json({ pitch });
  } catch (err) {
    console.error('[api/ai-pitch]', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'AI pitch generation failed.',
    });
  }
}

