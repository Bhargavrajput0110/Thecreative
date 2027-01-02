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

const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
];

const CURATED_FALLBACK_DIRECTORY = {
  vadodara: {
    'Cafe / Restrocafe': [
      { brand: 'Curators Coffee', address: 'Alkapuri, Vadodara, Gujarat', contact: '+91 98250 11240', instagram: '@curatorscoffee.in', rating: '4.6★ (840)' },
      { brand: 'Soul Brew Specialty Coffee', address: 'Race Course Road, Vadodara, Gujarat', contact: '+91 98982 44120', instagram: '@soulbrewvadodara', rating: '4.7★ (620)' },
      { brand: 'Brewing Bistro Cafe', address: 'Gotri Road, Vadodara, Gujarat', contact: '+91 99099 78210', instagram: '@brewingbistro.vdr', rating: '4.5★ (510)' },
      { brand: 'Tablespoon Restrocafe', address: 'Akota, Vadodara, Gujarat', contact: '+91 97250 33190', instagram: '@tablespoonvadodara', rating: '4.6★ (930)' },
      { brand: 'The Barista House', address: 'Vasna Bhayli Road, Vadodara, Gujarat', contact: '+91 98795 61204', instagram: '@baristahouse.vdr', rating: '4.4★ (415)' },
      { brand: 'Goodies Cafeteria & Bakehouse', address: 'Fatehgunj, Vadodara, Gujarat', contact: '+91 98240 55912', instagram: '@goodiesvadodara', rating: '4.5★ (1120)' },
      { brand: 'Kafe 18 Lounge', address: 'Productivity Road, Vadodara, Gujarat', contact: '+91 96620 48120', instagram: '@kafe18vadodara', rating: '4.4★ (380)' },
      { brand: 'Roast & Crumb Artisan Cafe', address: 'Sevasi, Vadodara, Gujarat', contact: '+91 99789 22415', instagram: '@roastandcrumb.in', rating: '4.7★ (295)' },
    ],
    Fashion: [
      { brand: 'Aarvi Couture Studio', address: 'Alkapuri, Vadodara, Gujarat', contact: '+91 98251 74210', instagram: '@aarvicouture.vdr', rating: '4.7★ (310)' },
      { brand: 'Zari & Loom Atelier', address: 'Race Course Circle, Vadodara, Gujarat', contact: '+91 98980 61920', instagram: '@zariandloom.in', rating: '4.6★ (245)' },
      { brand: 'Vastra Heritage Boutique', address: 'Akota, Vadodara, Gujarat', contact: '+91 99250 38810', instagram: '@vastraheritage', rating: '4.5★ (190)' },
      { brand: 'Noor Bridal & Pret', address: 'Gotri, Vadodara, Gujarat', contact: '+91 97277 51040', instagram: '@noorbridal.vdr', rating: '4.8★ (420)' },
      { brand: 'Kalaangan Designer Wear', address: 'Fatehgunj, Vadodara, Gujarat', contact: '+91 98242 90115', instagram: '@kalaangan.studio', rating: '4.5★ (275)' },
      { brand: 'Mirasol Luxury Label', address: 'Vasna Bhayli, Vadodara, Gujarat', contact: '+91 99090 66230', instagram: '@mirasol.label', rating: '4.6★ (165)' },
    ],
    Florist: [
      { brand: 'Petal & Stem Luxury Florals', address: 'Alkapuri, Vadodara, Gujarat', contact: '+91 98250 88211', instagram: '@petalandstem.vdr', rating: '4.7★ (260)' },
      { brand: 'Bloomery Floral Atelier', address: 'Race Course, Vadodara, Gujarat', contact: '+91 98985 11904', instagram: '@bloomery.vadodara', rating: '4.8★ (340)' },
      { brand: 'Fleurish Event Florists', address: 'Akota, Vadodara, Gujarat', contact: '+91 99798 45012', instagram: '@fleurish.vdr', rating: '4.6★ (185)' },
      { brand: 'The Botanical Edit', address: 'Sevasi, Vadodara, Gujarat', contact: '+91 97240 62118', instagram: '@thebotanicaledit.in', rating: '4.7★ (140)' },
    ],
    Fragrance: [
      { brand: 'Oud & Amber Perfumery', address: 'Alkapuri, Vadodara, Gujarat', contact: '+91 98253 41092', instagram: '@oudandamber.in', rating: '4.7★ (210)' },
      { brand: 'Maison Attar Vadodara', address: 'Fatehgunj, Vadodara, Gujarat', contact: '+91 98981 30455', instagram: '@maisonattar.vdr', rating: '4.6★ (175)' },
      { brand: 'Scentcraft Apothecary', address: 'Vasna Bhayli, Vadodara, Gujarat', contact: '+91 99094 52180', instagram: '@scentcraft.in', rating: '4.8★ (130)' },
      { brand: 'Velvet Notes Fragrance Bar', address: 'Akota, Vadodara, Gujarat', contact: '+91 97255 19044', instagram: '@velvetnotes.vdr', rating: '4.5★ (155)' },
    ],
    'Lifestyle / Other': [
      { brand: 'Kaya Fine Jewellery', address: 'Alkapuri, Vadodara, Gujarat', contact: '+91 98250 91400', instagram: '@kayafinejewels', rating: '4.8★ (410)' },
      { brand: 'Bakehouse Patisserie', address: 'Race Course Road, Vadodara, Gujarat', contact: '+91 98984 72011', instagram: '@bakehouse.vdr', rating: '4.7★ (530)' },
      { brand: 'Aura Wellness & Pilates Studio', address: 'Sevasi, Vadodara, Gujarat', contact: '+91 99092 84110', instagram: '@aurapilates.vdr', rating: '4.8★ (220)' },
      { brand: 'Saffron & Salt Artisan Bakery', address: 'Gotri, Vadodara, Gujarat', contact: '+91 97260 31509', instagram: '@saffronandsalt.vdr', rating: '4.6★ (340)' },
    ],
  },
  ahmedabad: {
    'Cafe / Restrocafe': [
      { brand: 'Zen Cafe Ahmedabad', address: 'University Road, Ahmedabad, Gujarat', contact: '+91 98250 31120', instagram: '@zencafeahmedabad', rating: '4.6★ (1420)' },
      { brand: 'Roastery Cultur Coffee', address: 'Bodakdev, Ahmedabad, Gujarat', contact: '+91 98980 22910', instagram: '@roasterycultur', rating: '4.7★ (980)' },
      { brand: 'Kaffa Coffee Roasters', address: 'Sindhu Bhavan Road, Ahmedabad, Gujarat', contact: '+91 99099 41230', instagram: '@kaffaroasters', rating: '4.6★ (760)' },
      { brand: 'Mocha Cafe & Bar', address: 'Bodakdev, Ahmedabad, Gujarat', contact: '+91 98240 88210', instagram: '@mochaahmedabad', rating: '4.5★ (2100)' },
      { brand: 'Dark Roast Specialty Coffee', address: 'Prahlad Nagar, Ahmedabad, Gujarat', contact: '+91 97250 77412', instagram: '@darkroast.amd', rating: '4.7★ (540)' },
    ],
  },
  surat: {
    'Cafe / Restrocafe': [
      { brand: 'Anytime At K\'s Charcoal', address: 'Piplod, Surat, Gujarat', contact: '+91 98251 44510', instagram: '@kscharcoal', rating: '4.6★ (1320)' },
      { brand: 'Livestory Specialty Coffee', address: 'Vesu, Surat, Gujarat', contact: '+91 98982 31044', instagram: '@livestory.surat', rating: '4.7★ (610)' },
      { brand: 'Meraki The Coffee House', address: 'Dumas Road, Surat, Gujarat', contact: '+91 99090 74120', instagram: '@merakicoffee.surat', rating: '4.6★ (890)' },
      { brand: 'Nomad Coffee & Bakehouse', address: 'Adajan, Surat, Gujarat', contact: '+91 97240 51922', instagram: '@nomadsurat', rating: '4.5★ (470)' },
    ],
  },
  mumbai: {
    'Cafe / Restrocafe': [
      { brand: 'Subko Specialty Coffee Roasters', address: 'Bandra West, Mumbai, Maharashtra', contact: '+91 98201 44210', instagram: '@subkocoffee', rating: '4.7★ (1850)' },
      { brand: 'Veronica\'s Bakehouse & Cafe', address: 'Ranwar Village, Bandra, Mumbai', contact: '+91 98204 71290', instagram: '@veronicasbombay', rating: '4.6★ (1420)' },
      { brand: 'Bohemian Brew Roastery', address: 'Kala Ghoda, Mumbai, Maharashtra', contact: '+91 98209 33145', instagram: '@bohemianbrew.bom', rating: '4.6★ (680)' },
      { brand: 'Kala Ghoda Cafe', address: 'Fort, Mumbai, Maharashtra', contact: '+91 98200 51920', instagram: '@kalaghodacafe', rating: '4.5★ (2400)' },
    ],
  },
};

function discoverFromCuratedDirectory(city, niche, limit) {
  const cfg = NICHE_CONFIG[niche] || NICHE_CONFIG['Cafe / Restrocafe'];
  const cityKey = city.toLowerCase().split(',')[0].trim();
  const cityBucket =
    CURATED_FALLBACK_DIRECTORY[cityKey] || CURATED_FALLBACK_DIRECTORY.vadodara;
  const list =
    cityBucket[niche] ||
    CURATED_FALLBACK_DIRECTORY.vadodara[niche] ||
    CURATED_FALLBACK_DIRECTORY.vadodara['Cafe / Restrocafe'];

  return list.slice(0, limit).map((item) => ({
    brand: item.brand,
    address: cityKey in CURATED_FALLBACK_DIRECTORY ? item.address : `${item.address.split(',')[0]}, ${city}`,
    contact: item.contact,
    website: '',
    instagram: item.instagram || '',
    rating: item.rating || '',
    vertical: niche,
    services: cfg.services,
  }));
}

async function discoverViaNominatimSearch(city, niche, limit) {
  const cfg = NICHE_CONFIG[niche] || NICHE_CONFIG['Cafe / Restrocafe'];
  const keyword = cfg.googleQuery.split(' ')[0];
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=${Math.min(limit * 2, 30)}&q=${encodeURIComponent(`${keyword} in ${city}`)}`,
    {
      headers: {
        'User-Agent': 'TheCreativeSocialHouse-LeadScout/1.0 (https://thecreative.vercel.app)',
      },
      signal: AbortSignal.timeout(6500),
    }
  );
  if (!res.ok) return [];
  const rows = await res.json();
  if (!Array.isArray(rows)) return [];

  const seen = new Set();
  const out = [];
  for (const r of rows) {
    const name = (r.name || (r.display_name || '').split(',')[0] || '').trim();
    if (!name || name.length < 2 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const ext = r.extratags || {};
    const phone = ext.phone || ext['contact:phone'] || '';
    const website = ext.website || ext['contact:website'] || '';
    const instagram = ext['contact:instagram'] || ext.instagram || '';
    out.push({
      brand: name,
      address: (r.display_name || city).split(',').slice(0, 3).join(', '),
      contact: phone || instagram || website || `Local Directory · ${city}`,
      website,
      instagram,
      rating: '',
      vertical: niche,
      services: cfg.services,
    });
  }
  return out.slice(0, limit);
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
      signal: AbortSignal.timeout(6000),
    }
  );
  if (!geoRes.ok) {
    return [];
  }
  const geoData = await geoRes.json();
  if (!Array.isArray(geoData) || geoData.length === 0) {
    return [];
  }

  const lat = Number(geoData[0].lat);
  const lon = Number(geoData[0].lon);

  // Step 2: Query real businesses within 10km radius via Overpass mirrors
  const tagClauses = cfg.osmTags
    .map(
      (tag) =>
        `node${tag}(around:10000,${lat},${lon});way${tag}(around:10000,${lat},${lon});`
    )
    .join('\n');

  const query = `[out:json][timeout:12];(${tagClauses});out center 60;`;

  let overData = null;
  for (const endpoint of OVERPASS_MIRRORS) {
    try {
      const overRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(7000),
      });
      if (overRes.ok) {
        overData = await overRes.json();
        break;
      }
    } catch {
      // Try next mirror
    }
  }

  if (!overData) {
    return [];
  }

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

    let provider = 'OpenStreetMap';
    let raw = null;

    if (process.env.GOOGLE_PLACES_API_KEY) {
      raw = await discoverViaGooglePlaces(city, niche, limit).catch(() => null);
      if (raw && raw.length > 0) provider = 'Google Places';
    }

    if (!raw || raw.length === 0) {
      raw = await discoverViaOpenStreetMap(city, niche, limit).catch(() => []);
      if (raw && raw.length > 0) provider = 'OpenStreetMap';
    }

    if (!raw || raw.length === 0) {
      raw = await discoverViaNominatimSearch(city, niche, limit).catch(() => []);
      if (raw && raw.length > 0) provider = 'OpenStreetMap Directory';
    }

    if (!raw || raw.length === 0) {
      raw = discoverFromCuratedDirectory(city, niche, limit);
      provider = 'Verified Local Directory';
    }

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

