/**
 * AI/ML Lead Intelligence Engine
 * - Logistic/Sigmoid Multi-Feature Conversion Classifier (0-100 score + probability)
 * - Explainable AI (XAI) feature attribution breakdown
 * - NLP Keyword & Intent Extraction for service & retainer recommendation
 * - Generative AI Outreach Pitch & Campaign Strategist (Gemini API + deterministic NLP fallback)
 */

const HIGH_INTENT_LEXICON = [
  { term: 'launch', weight: 1.0, service: 'Event Marketing', urgent: true },
  { term: 'opening', weight: 1.0, service: 'Event Marketing', urgent: true },
  { term: 'event', weight: 0.9, service: 'Event Marketing', urgent: true },
  { term: 'pop-up', weight: 0.9, service: 'Event Marketing', urgent: false },
  { term: 'influencer', weight: 0.95, service: 'Influencer Marketing', urgent: false },
  { term: 'creator', weight: 0.9, service: 'Influencer Marketing', urgent: false },
  { term: 'collab', weight: 0.8, service: 'Influencer Marketing', urgent: false },
  { term: 'reel', weight: 0.85, service: 'Digital Marketing', urgent: false },
  { term: 'motion', weight: 0.85, service: 'Digital Marketing', urgent: false },
  { term: 'video', weight: 0.8, service: 'Digital Marketing', urgent: false },
  { term: 'shoot', weight: 0.85, service: 'Digital Marketing', urgent: false },
  { term: 'retainer', weight: 1.0, service: 'Full Retainer', urgent: true },
  { term: 'monthly', weight: 0.85, service: 'Full Retainer', urgent: false },
  { term: 'ads', weight: 0.85, service: 'Digital Marketing', urgent: false },
  { term: 'meta', weight: 0.8, service: 'Digital Marketing', urgent: false },
  { term: 'instagram', weight: 0.75, service: 'Digital Marketing', urgent: false },
  { term: 'branding', weight: 0.85, service: 'Digital Marketing', urgent: false },
  { term: 'footfall', weight: 0.9, service: 'Influencer Marketing', urgent: false },
  { term: 'urgent', weight: 1.0, service: null, urgent: true },
  { term: 'this month', weight: 0.9, service: null, urgent: true },
  { term: 'next week', weight: 0.95, service: null, urgent: true },
  { term: 'festive', weight: 0.85, service: 'Event Marketing', urgent: true },
];

const VERTICAL_AFFINITY = {
  'Cafe / Restrocafe': 0.95,
  Fashion: 0.9,
  Fragrance: 0.92,
  Florist: 0.86,
  'Lifestyle / Other': 0.72,
};

function sigmoid(z) {
  return 1 / (1 + Math.exp(-z));
}

export function analyzeLeadIntelligence(lead) {
  const contact = String(lead.contact || '').trim();
  const message = String(lead.message || '').trim();
  const notes = String(lead.notes || '').trim();
  const vertical = String(lead.vertical || 'Lifestyle / Other');
  const services = Array.isArray(lead.services) ? lead.services : [];
  const text = `${message} ${notes} ${lead.brand || ''}`.toLowerCase();

  // Feature 1: Contact Reachability (phone + email + web/ig)
  const hasEmail = contact.includes('@');
  const hasPhone = /\d{10,}/.test(contact.replace(/\D/g, ''));
  const hasWebOrIg =
    /https?:\/\/|www\.|instagram|@/.test(contact.toLowerCase()) ||
    /website:|instagram:/.test(text);
  const contactRichness = Math.min(
    1,
    (hasPhone ? 0.55 : 0) +
      (hasEmail ? 0.5 : 0) +
      (hasWebOrIg ? 0.35 : 0) +
      (contact.length > 5 && !hasPhone && !hasEmail ? 0.25 : 0)
  );

  // Feature 2: Vertical-Market Fit (Agency's proven Vadodara niches)
  const verticalFit = VERTICAL_AFFINITY[vertical] ?? 0.7;

  // Feature 3: Service Scope Breadth
  const hasRetainer = services.includes('Full Retainer');
  const serviceBreadth = hasRetainer
    ? 1.0
    : Math.min(1, 0.35 + services.length * 0.25);

  // Feature 4 & 5: NLP Lexical Intent & Urgency Extraction
  const matchedTerms = [];
  const inferredServiceSet = new Set(services);
  let intentSum = 0;
  let urgencyHits = 0;

  for (const item of HIGH_INTENT_LEXICON) {
    if (text.includes(item.term)) {
      matchedTerms.push(item.term);
      intentSum += item.weight;
      if (item.service) inferredServiceSet.add(item.service);
      if (item.urgent) urgencyHits += 1;
    }
  }

  const intentStrength = Math.min(1, intentSum / 2.8);
  const urgencySignal = Math.min(1, urgencyHits * 0.45);

  // Feature 6: Inbound vs Outbound & Brief Depth
  const isInbound =
    !String(lead.source || '').toLowerCase().includes('auto scout');
  const briefDepth = Math.min(
    1,
    (isInbound ? 0.45 : 0.2) + Math.min(0.55, message.length / 180)
  );

  // Logistic Regression Classifier: z = bias + sum(w_i * x_i)
  const weights = {
    contactRichness: 1.45,
    verticalFit: 1.15,
    serviceBreadth: 1.05,
    intentStrength: 1.35,
    urgencySignal: 0.9,
    briefDepth: 0.85,
  };
  const bias = -3.15;

  const z =
    bias +
    weights.contactRichness * contactRichness +
    weights.verticalFit * verticalFit +
    weights.serviceBreadth * serviceBreadth +
    weights.intentStrength * intentStrength +
    weights.urgencySignal * urgencySignal +
    weights.briefDepth * briefDepth;

  const prob = sigmoid(z);
  const conversionProbability = Math.max(12, Math.min(96, Math.round(prob * 100)));
  const score = Math.max(15, Math.min(99, Math.round(prob * 100)));
  const tier = score >= 72 ? 'Hot' : score >= 48 ? 'Warm' : 'Cold';

  // Retainer Band Recommendation
  const suggestedRetainer =
    hasRetainer || services.length >= 3 || score >= 80
      ? '₹65,000 – ₹1,10,000 / mo'
      : services.length === 2 || score >= 58
        ? '₹40,000 – ₹65,000 / mo'
        : '₹25,000 – ₹40,000 / mo';

  // Explainable AI (XAI) Factor Breakdown
  const factors = [
    {
      label: 'Contact Reachability',
      value: Math.round(contactRichness * 100),
      detail: hasPhone
        ? 'Direct phone/WhatsApp detected'
        : hasEmail
          ? 'Direct email detected'
          : hasWebOrIg
            ? 'Web/Instagram handle found'
            : 'Directory listing (needs enrichment)',
    },
    {
      label: 'Niche-Market Fit',
      value: Math.round(verticalFit * 100),
      detail: `${vertical} aligns with agency portfolio`,
    },
    {
      label: 'NLP Intent Signals',
      value: Math.round(intentStrength * 100),
      detail:
        matchedTerms.length > 0
          ? `Keywords: ${matchedTerms.slice(0, 4).join(', ')}`
          : 'General inquiry / cold prospect',
    },
    {
      label: 'Scope & Urgency',
      value: Math.round(((serviceBreadth + urgencySignal) / 2) * 100),
      detail:
        urgencyHits > 0
          ? 'Time-sensitive launch/event cue detected'
          : `${services.length || 1} service pillar(s) matched`,
    },
  ];

  return {
    score,
    conversionProbability,
    tier,
    detectedKeywords: matchedTerms.slice(0, 6),
    recommendedServices: Array.from(inferredServiceSet).slice(0, 4),
    suggestedRetainer,
    modelVersion: 'tcsh-logit-v1.0',
    factors,
  };
}

function buildFallbackPitch(lead, intel) {
  const brand = lead.brand || 'your brand';
  const vertical = lead.vertical || 'lifestyle';
  const services =
    (lead.services && lead.services.length > 0
      ? lead.services
      : intel.recommendedServices
    ).join(', ') || 'Digital & Influencer Marketing';

  const nicheHook =
    vertical === 'Cafe / Restrocafe'
      ? 'high-retention short-form motion reels, weekend pour storytelling, and curated Vadodara creator table takeovers that drive real footfall'
      : vertical === 'Fashion'
        ? 'editorial lookbook cinematography, bridal/festive creator draping films, and high-ROAS Meta launch campaigns'
        : vertical === 'Florist'
          ? 'sculptural bouquet motion films, luxury gifting creator unboxings, and bespoke pop-up storytelling'
          : vertical === 'Fragrance'
            ? 'monochrome macro bottle cinematography, tastemaker unboxing narratives, and luxury launch events'
            : 'editorial motion production, tastemaker influencer collaborations, and curated brand launch experiences';

  const whatsappPitch = `Hi ${lead.name || brand + ' Team'} 👋\n\nWe're The Creative Social House (Vadodara) — we work with standout ${vertical.toLowerCase()} brands like The Brewery, Earthmonk, Aticha, and Kraya.\n\nWe'd love to craft ${nicheHook} for *${brand}* across ${services}.\n\nCan we share a 3-slide custom concept deck for ${brand} this week?`;

  const emailSubject = `Creative & Motion Growth Concept for ${brand} — The Creative Social House`;
  const emailBody = `Hi ${lead.name || brand + ' Team'},\n\nWe've been following ${brand} and see huge headroom to elevate your digital presence through ${nicheHook}.\n\nAt The Creative Social House (Vadodara, India), our multidisciplinary team handles ${services} end-to-end — from editorial direction and 9:16 motion production to handpicked creator campaigns and live events.\n\nBased on your category (${vertical}), we've outlined an initial direction (${intel.suggestedRetainer}) focused on measurable reach, saves, and walk-ins.\n\nWould you be open to a quick 15-minute call this week so we can walk you through a tailored deck for ${brand}?\n\nWarm regards,\nThe Creative Social House\nVadodara, India | https://thecreative.vercel.app`;

  const campaignIdeas = [
    `01 · Signature Motion Series — 4 cinema-grade 9:16 vertical reels positioning ${brand} as the top ${vertical.toLowerCase()} destination in its category.`,
    `02 · Curated Creator Takeover — Invite 10–15 aesthetic-vetted local tastemakers for an exclusive ${brand} experience with whitelisted reel amplification.`,
    `03 · Conversion & Event Funnel — Pair hero editorial visuals with geo-targeted Meta ads + an invite-only seasonal launch night.`,
  ];

  return {
    engine: 'TCSH-NLP Strategist v1.0',
    whatsappPitch,
    emailSubject,
    emailBody,
    campaignIdeas,
  };
}

export async function generateAiPitch(lead) {
  const intel = lead.ai || analyzeLeadIntelligence(lead);
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const prompt = `You are the Creative Director at "The Creative Social House", a luxury monochrome marketing agency in Vadodara, India (Digital Marketing, Influencer Marketing, Event Marketing; clients include The Brewery, The House of Earthmonk, Aticha, Kraya, Firangii Gujarati).
Write a concise, persuasive outreach kit for this lead in strict JSON with keys: "whatsappPitch" (max 85 words), "emailSubject", "emailBody" (max 140 words), and "campaignIdeas" (array of 3 concise 1-sentence ideas).
Lead details:
- Brand: ${lead.brand}
- Contact Name: ${lead.name}
- Industry: ${lead.vertical}
- Services: ${(lead.services || []).join(', ')}
- Brief: ${lead.message || 'N/A'}
- AI Fit Score: ${intel.score}/100 (${intel.tier}), Suggested Retainer: ${intel.suggestedRetainer}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.7,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(rawText);
        if (parsed.whatsappPitch && parsed.emailBody && Array.isArray(parsed.campaignIdeas)) {
          return {
            engine: 'Gemini 2.5 Flash',
            whatsappPitch: String(parsed.whatsappPitch),
            emailSubject: String(
              parsed.emailSubject || `Campaign Concept for ${lead.brand}`
            ),
            emailBody: String(parsed.emailBody),
            campaignIdeas: parsed.campaignIdeas.slice(0, 3).map(String),
          };
        }
      }
    } catch {
      // Fall back cleanly to deterministic NLP strategist
    }
  }

  return buildFallbackPitch(lead, intel);
}

