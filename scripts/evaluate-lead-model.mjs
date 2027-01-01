import {
  analyzeLeadIntelligence,
  generateAiPitch,
} from '../api/_lib/leadIntelligence.js';

/**
 * Evaluation & validation suite for the TCSH Logistic/Sigmoid Lead Scoring Model.
 * Run: `node scripts/evaluate-lead-model.mjs`
 */
const LABELED_TEST_LEADS = [
  {
    expectedTier: 'Hot',
    lead: {
      brand: 'Brew & Bloom Cafe',
      name: 'Rohan Shah',
      contact: '+91 98250 11223',
      vertical: 'Cafe / Restrocafe',
      services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
      message: 'Opening our new specialty restrocafe in Alkapuri next week. Need launch event, reels, and creator takeover urgently.',
      source: 'Website Brief',
    },
  },
  {
    expectedTier: 'Hot',
    lead: {
      brand: 'Zari Atelier',
      name: 'Meera Desai',
      contact: 'meera@zariatelier.in',
      vertical: 'Fashion',
      services: ['Full Retainer'],
      message: 'Looking for a monthly retainer for festive bridal lookbook shoot, Meta ads, and influencer collaborations this month.',
      source: 'Website Brief',
    },
  },
  {
    expectedTier: 'Hot',
    lead: {
      brand: 'Oud Maison',
      name: 'Kabir Patel',
      contact: '+91 98980 44556',
      vertical: 'Fragrance',
      services: ['Digital Marketing', 'Influencer Marketing'],
      message: 'Launching a new extrait de parfum line. Need motion video shoot, branding, and creator unboxing campaign.',
      source: 'Website Brief',
    },
  },
  {
    expectedTier: 'Warm',
    lead: {
      brand: 'Petal & Stem',
      name: 'Nidhi Joshi',
      contact: 'hello@petalandstem.in',
      vertical: 'Florist',
      services: ['Digital Marketing'],
      message: 'Interested in improving our Instagram presence and seasonal gifting campaigns.',
      source: 'Website Brief',
    },
  },
  {
    expectedTier: 'Warm',
    lead: {
      brand: 'Alkapuri Bistro',
      name: 'Alkapuri Bistro Team',
      contact: '+91 98240 77889',
      vertical: 'Cafe / Restrocafe',
      services: ['Digital Marketing', 'Influencer Marketing'],
      message: 'Auto-scouted Cafe / Restrocafe prospect in Vadodara. Website: https://alkapuribistro.in',
      source: 'Auto Scout (OpenStreetMap)',
    },
  },
  {
    expectedTier: 'Cold',
    lead: {
      brand: 'Generic Corner Shop',
      name: 'Owner',
      contact: 'Local Business · Vadodara',
      vertical: 'Lifestyle / Other',
      services: ['Digital Marketing'],
      message: 'Auto-scouted directory listing with no website or phone.',
      source: 'Auto Scout (OpenStreetMap)',
    },
  },
];

async function main() {
  console.log('\n=== TCSH AI/ML Lead Intelligence — Model Evaluation ===\n');
  let correct = 0;

  for (const sample of LABELED_TEST_LEADS) {
    const intel = analyzeLeadIntelligence(sample.lead);
    const match = intel.tier === sample.expectedTier;
    if (match) correct += 1;

    console.log(
      `[${match ? 'PASS' : 'DIFF'}] ${sample.lead.brand.padEnd(22)} | Score: ${String(
        intel.score
      ).padStart(2)}/100 | Conv: ${String(intel.conversionProbability).padStart(
        2
      )}% | Tier: ${intel.tier.padEnd(4)} (Expected: ${sample.expectedTier}) | Retainer: ${
        intel.suggestedRetainer
      }`
    );
  }

  const accuracy = Math.round((correct / LABELED_TEST_LEADS.length) * 100);
  console.log(`\nClassification Accuracy: ${correct}/${LABELED_TEST_LEADS.length} (${accuracy}%)`);

  const demoPitch = await generateAiPitch(LABELED_TEST_LEADS[0].lead);
  console.log(`\nSample AI Pitch Engine: ${demoPitch.engine}`);
  console.log(`Subject: ${demoPitch.emailSubject}`);
  console.log(`Campaign Ideas: ${demoPitch.campaignIdeas.length} generated\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
