import crypto from 'node:crypto';
import {
  listLeads,
  saveLead,
  verifyAdminRequest,
} from './_lib/leadsStore.js';
import { analyzeLeadIntelligence } from './_lib/leadIntelligence.js';

const NICHE_CONFIG = {
  'Cafe / Restrocafe': {
    osmTags: ['["amenity"="cafe"]', '["amenity"="restaurant"]'],
    googleQuery: 'specialty cafe restrocafe',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
  },
  Fashion: {
    osmTags: ['["shop"="clothes"]', '["shop"="boutique"]', '["shop"="fashion"]'],
    googleQuery: 'designer boutique fashion couture store',
    services: ['Digital Marketing', 'Influencer Marketing'],
  },
  Florist: {
    osmTags: ['["shop"="florist"]'],
    googleQuery: 'luxury florist flower shop',
    services: ['Digital Marketing', 'Event Marketing'],
  },
  Fragrance: {
    osmTags: ['["shop"="perfumery"]', '["shop"="cosmetics"]'],
    googleQuery: 'perfume boutique luxury cosmetics',
    services: ['Digital Marketing', 'Influencer Marketing'],
  },
  'Lifestyle / Other': {
    osmTags: ['["shop"="jewelry"]', '["shop"="bakery"]', '["amenity"="bar"]'],
    googleQuery: 'luxury lounge bakery jewelry studio',
    services: ['Digital Marketing', 'Event Marketing'],
  },
};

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

async function discoverViaGooglePlaces(city, niche, limit) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return null;

  const cfg = NICHE_CONFIG[niche] || NICHE_CONFIG['Cafe / Restrocafe'];
  const query = `${cfg.googleQuery} in ${city}`;
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask':
        'places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({ textQuery: query, maxResultCount: Math.min(limit, 20) }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const places = Array.isArray(data.places) ? data.places : [];

  return places
    .map((p) => ({
      brand: p.displayName?.text || '',
      address: p.formattedAddress || city,
      contact:
        p.nationalPhoneNumber ||
        p.websiteUri ||
        `Google Maps (${city})`,
      website: p.websiteUri || '',
      instagram: '',
      rating: p.rating ? `${p.rating}★ (${p.userRatingCount || 0})` : '',
      vertical: niche,
      services: cfg.services,
    }))
    .filter((p) => p.brand);
}

async function discoverViaOpenStreetMap(city, niche, limit) {
  const cfg = NICHE_CONFIG[niche] || NICHE_CONFIG['Cafe / Restrocafe'];

  // Step 1: Geocode city center via Nominatim
  const geoRes = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city)}`,
    {
      headers: {
        'User-Agent': 'TheCreativeSocialHouse-LeadScout/1.0 (https://thecreative.vercel.app)',
      },
    }
  );
  if (!geoRes.ok) {
    throw new Error('Could not geocode city. Please try another city name.');
  }
  const geoData = await geoRes.json();
  if (!Array.isArray(geoData) || geoData.length === 0) {
    throw new Error(`City "${city}" not found.`);
  }

  const lat = Number(geoData[0].lat);
  const lon = Number(geoData[0].lon);

  // Step 2: Query real businesses within 10km radius via Overpass API
  const tagClauses = cfg.osmTags
    .map(
      (tag) =>
        `node${tag}(around:10000,${lat},${lon});way${tag}(around:10000,${lat},${lon});`
    )
    .join('\n');

  const query = `[out:json][timeout:18];(${tagClauses});out center 60;`;
  const overRes = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!overRes.ok) {
    throw new Error('Directory lookup is temporarily busy. Please retry in a few seconds.');
  }

  const overData = await overRes.json();
  const elements = Array.isArray(overData.elements) ? overData.elements : [];

  const seenNames = new Set();
  const results = [];

  for (const el of elements) {
    const t = el.tags || {};
    const name = (t.name || '').trim();
    if (!name || name.length < 2) continue;
    const norm = name.toLowerCase();
    if (seenNames.has(norm)) continue;
    seenNames.add(norm);

    const phone = t.phone || t['contact:phone'] || t['contact:mobile'] || '';
    const email = t.email || t['contact:email'] || '';
    const website = t.website || t['contact:website'] || '';
    const instagram = t['contact:instagram'] || t.instagram || '';
    const addrParts = [
      t['addr:street'],
      t['addr:suburb'] || t['addr:neighbourhood'],
      t['addr:city'] || city,
    ].filter(Boolean);

    const contact =
      phone ||
      email ||
      instagram ||
      website ||
      `Local Business · ${addrParts.join(', ') || city}`;

    results.push({
      brand: name,
      address: addrParts.join(', ') || city,
      contact,
      website,
      instagram,
      rating: '',
      vertical: niche,
      services: cfg.services,
      priority: (phone ? 3 : 0) + (instagram ? 2 : 0) + (website ? 1 : 0) + (email ? 2 : 0),
    });
  }

  // Prioritize businesses with real phone/email/Instagram/website first
  return results
    .sort((a, b) => b.priority - a.priority)
    .slice(0, Math.min(limit, 25));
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
    const city = String(body.city || 'Vadodara, India').trim().slice(0, 80);
    const niche = String(body.niche || 'Cafe / Restrocafe');
    const limit = Math.max(3, Math.min(20, Number(body.limit) || 12));
    const autoImport = Boolean(body.autoImport);

    const existingLeads = await listLeads();
    const existingBrands = new Set(
      existingLeads.map((l) => (l.brand || '').trim().toLowerCase())
    );

    const provider = process.env.GOOGLE_PLACES_API_KEY
      ? 'Google Places'
      : 'OpenStreetMap';

    const raw =
      (await discoverViaGooglePlaces(city, niche, limit)) ||
      (await discoverViaOpenStreetMap(city, niche, limit));

    const discovered = raw
      .map((item) => {
        const previewMsg = [
          item.address ? `Location: ${item.address}` : '',
          item.website ? `Website: ${item.website}` : '',
          item.instagram ? `Instagram: ${item.instagram}` : '',
          item.rating ? `Rating: ${item.rating}` : '',
        ]
          .filter(Boolean)
          .join(' · ');

        const ai = analyzeLeadIntelligence({
          brand: item.brand,
          contact: item.contact,
          vertical: item.vertical,
          services: item.services,
          message: `Auto-scouted ${item.vertical} prospect in ${city}. ${previewMsg}`,
          source: `Auto Scout (${provider})`,
        });

        return {
          ...item,
          ai,
          alreadyInCrm: existingBrands.has(item.brand.toLowerCase()),
        };
      })
      .sort((a, b) => (b.ai?.score || 0) - (a.ai?.score || 0));

    const imported = [];
    if (autoImport) {
      const now = new Date().toISOString();
      for (const item of discovered) {
        if (item.alreadyInCrm) continue;
        const details = [
          item.address ? `Location: ${item.address}` : '',
          item.website ? `Website: ${item.website}` : '',
          item.instagram ? `Instagram: ${item.instagram}` : '',
          item.rating ? `Rating: ${item.rating}` : '',
        ]
          .filter(Boolean)
          .join(' · ');

        const lead = {
          id: `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
          name: `${item.brand} Team`,
          brand: item.brand,
          contact: item.contact,
          vertical: item.vertical,
          services: item.services,
          message: `Auto-scouted ${item.vertical} prospect in ${city}. ${details}`,
          status: 'New',
          notes: '',
          estimatedValue: item.ai?.suggestedRetainer || '',
          followUpDate: '',
          assignee: 'Unassigned',
          source: `Auto Scout (${provider})`,
          ai: item.ai,
          activities: [
            {
              at: now,
              type: 'created',
              text: `Auto-scouted via ${provider} · AI Fit Score ${item.ai.score}/100 (${item.ai.tier})`,
            },
          ],
          createdAt: now,
          updatedAt: now,
        };
        await saveLead(lead);
        imported.push(lead);
        item.alreadyInCrm = true;
      }
    }

    return res.status(200).json({
      provider,
      city,
      niche,
      discovered,
      importedCount: imported.length,
      imported,
    });
  } catch (err) {
    console.error('[api/lead-finder]', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Lead discovery failed.',
    });
  }
}

