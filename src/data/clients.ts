export type ClientCategory =
  | 'Cafes & Restrocafes'
  | 'Fashion'
  | 'Florist'
  | 'Fragrance';

export type ServicePillar =
  | 'Digital Marketing'
  | 'Influencer Marketing'
  | 'Event Marketing';

export interface MediaAsset {
  id: string;
  type: 'photo' | 'video';
  /** Cloudflare R2 object key, e.g. clients/the-brewery/photo-1.jpg */
  r2Key: string;
  /** High-resolution editorial fallback used if an R2 asset is not yet uploaded */
  fallbackUrl: string;
  /** Poster image for video items */
  posterFallback?: string;
  aspect: 'portrait' | 'landscape' | 'square';
  caption: string;
}

export interface ClientWork {
  slug: string;
  index: string;
  name: string;
  category: ClientCategory;
  year: string;
  location: string;
  services: ServicePillar[];
  /** True only when real client photos/videos are uploaded to R2 */
  hasRealMedia?: boolean;
  /** True only when a real client logo file is uploaded to R2 */
  hasRealLogo?: boolean;
  /** Cloudflare R2 object key for client PNG/JPG logo */
  logoR2Key: string;
  /** Optional scale multiplier to normalize padded logos */
  logoScale?: number;
  /** Monogram/editorial badge subtitle shown when PNG logo is not yet uploaded */
  logoSubtitle: string;
  headline: string;
  summary: string;
  metrics: { label: string; value: string }[];
  cover: MediaAsset;
  gallery: MediaAsset[];
}

export const CATEGORIES: Array<'All' | ClientCategory> = [
  'All',
  'Cafes & Restrocafes',
  'Fashion',
  'Florist',
  'Fragrance',
];

export const CLIENTS: ClientWork[] = [
  {
    slug: 'the-brewery',
    index: '01',
    hasRealMedia: true,
    name: 'The Brewery',
    category: 'Cafes & Restrocafes',
    year: '2026',
    location: 'Hospitality & Craft',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/the-brewery/logo.png',
    logoSubtitle: 'HAPPINESS BREWED',
    headline: 'Turning weekend pours & live acoustic nights into city-wide cultural moments.',
    summary:
      'End-to-end social identity, menu & cocktail graphic design, creator tasting nights, and high-velocity short-form reels engineered to keep every table booked.',
    metrics: [
      { label: 'Organic Reel Views', value: '2.4M+' },
      { label: 'Creator Activations', value: '48' },
      { label: 'Weekend Footfall Lift', value: '+64%' },
    ],
    cover: {
      id: 'brewery-cover',
      type: 'photo',
      r2Key: 'clients/the-brewery/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1400&q=85',
      aspect: 'landscape',
      caption: 'Live acoustic music & evening ambience',
    },
    gallery: [
      {
        id: 'brewery-reel-1',
        type: 'video',
        r2Key: 'clients/the-brewery/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Valentine Evening Story Reel',
      },
      {
        id: 'brewery-reel-2',
        type: 'video',
        r2Key: 'clients/the-brewery/reel-2.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Tropical Berry Kinetic Typography Reel',
      },
      {
        id: 'brewery-photo-1',
        type: 'photo',
        r2Key: 'clients/the-brewery/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Live band & crowd energy',
      },
      {
        id: 'brewery-photo-2',
        type: 'photo',
        r2Key: 'clients/the-brewery/photo-2.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        caption: 'Evening lounge & table atmosphere',
      },
      {
        id: 'brewery-photo-3',
        type: 'photo',
        r2Key: 'clients/the-brewery/photo-3.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85',
        aspect: 'landscape',
        caption: 'Golden hour editorial storytelling',
      },
      {
        id: 'brewery-graphic-1',
        type: 'photo',
        r2Key: 'clients/the-brewery/graphic-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Branding & Graphic Design — Imli Cola Punch',
      },
      {
        id: 'brewery-graphic-2',
        type: 'photo',
        r2Key: 'clients/the-brewery/graphic-2.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Branding & Graphic Design — Baked Burrata',
      },
      {
        id: 'brewery-graphic-3',
        type: 'photo',
        r2Key: 'clients/the-brewery/graphic-3.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Branding & Graphic Design — Chilli Crisp Dumplings',
      },
      {
        id: 'brewery-graphic-4',
        type: 'photo',
        r2Key: 'clients/the-brewery/graphic-4.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Branding & Graphic Design — Tropical Berry',
      },
    ],
  },
  {
    slug: 'the-house-of-earthmonk',
    index: '02',
    hasRealMedia: true,
    hasRealLogo: true,
    name: 'The House of Earthmonk',
    category: 'Cafes & Restrocafes',
    year: '2026',
    location: 'Slow Coffee & Dining',
    services: ['Digital Marketing', 'Influencer Marketing'],
    logoR2Key: 'clients/the-house-of-earthmonk/logo.png',
    logoSubtitle: 'ARTISAN CAFE',
    headline: 'Minimalist ritual storytelling for a serene sanctuary cafe.',
    summary:
      'We crafted a tactile, slow-living visual direction across Instagram reels, sensory courtyard films, and lifestyle creator mornings that positioned Earthmonk as a destination.',
    metrics: [
      { label: 'Monthly Reach', value: '1.8M' },
      { label: 'Avg. Save Rate', value: '11.4%' },
      { label: 'Community Growth', value: '3.2x' },
    ],
    cover: {
      id: 'earthmonk-cover',
      type: 'photo',
      r2Key: 'clients/the-house-of-earthmonk/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85',
      aspect: 'landscape',
      caption: 'Sunlit glasshouse sanctuary & interior editorial',
    },
    gallery: [
      {
        id: 'earthmonk-reel-1',
        type: 'video',
        r2Key: 'clients/the-house-of-earthmonk/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Slow Living Courtyard Film',
      },
      {
        id: 'earthmonk-photo-1',
        type: 'photo',
        r2Key: 'clients/the-house-of-earthmonk/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Architectural seating & botanical light',
      },
      {
        id: 'earthmonk-photo-2',
        type: 'photo',
        r2Key: 'clients/the-house-of-earthmonk/photo-2.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Palm courtyard shadow play',
      },
      {
        id: 'earthmonk-photo-3',
        type: 'photo',
        r2Key: 'clients/the-house-of-earthmonk/photo-3.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Morning light across marble tables',
      },
    ],
  },
  {
    slug: 'aticha',
    index: '03',
    hasRealMedia: true,
    hasRealLogo: true,
    name: 'Aticha',
    category: 'Cafes & Restrocafes',
    year: '2026',
    location: 'Cafe and Diner',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/aticha/logo.png',
    logoSubtitle: 'CAFE AND DINER',
    headline: 'Sun-drenched tables, creator mornings, and effortless hospitality.',
    summary:
      'Built an unmistakable feed architecture paired with golden-hour creator shoots, signature beverage campaigns, and invite-only launch events.',
    metrics: [
      { label: 'Event Attendance', value: '1,200+' },
      { label: 'Engagement Rate', value: '8.9%' },
      { label: 'Repeat Visits', value: '+52%' },
    ],
    cover: {
      id: 'aticha-cover',
      type: 'photo',
      r2Key: 'clients/aticha/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85',
      aspect: 'portrait',
      caption: 'Golden hour creator beverage campaign',
    },
    gallery: [
      {
        id: 'aticha-reel-1',
        type: 'video',
        r2Key: 'clients/aticha/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Cafe & Diner Story Film',
      },
      {
        id: 'aticha-photo-1',
        type: 'photo',
        r2Key: 'clients/aticha/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Aticha interior & architectural signage',
      },
      {
        id: 'aticha-photo-2',
        type: 'photo',
        r2Key: 'clients/aticha/photo-2.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Influencer table session',
      },
      {
        id: 'aticha-photo-3',
        type: 'photo',
        r2Key: 'clients/aticha/photo-3.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Dappled palm light & marble table',
      },
      {
        id: 'aticha-photo-4',
        type: 'photo',
        r2Key: 'clients/aticha/photo-4.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Lifestyle creator editorial',
      },
      {
        id: 'aticha-photo-5',
        type: 'photo',
        r2Key: 'clients/aticha/photo-5.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Signature diner ambience',
      },
    ],
  },
  {
    slug: 'kraya',
    index: '04',
    hasRealMedia: true,
    hasRealLogo: true,
    name: 'Kraya',
    category: 'Fragrance',
    year: '2026',
    location: 'Luxury Extrait de Parfum',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/kraya/logo.jpg',
    logoScale: 2.1,
    logoSubtitle: 'EXTRAIT DE PARFUM',
    headline: 'High-fashion fragrance campaigns sculpted in light, shadow & glass.',
    summary:
      'Editorial product cinematography, silhouette studio lookbooks, and luxury creator unboxing narratives for Kraya Moksha & Karma.',
    metrics: [
      { label: 'Campaign Reach', value: '3.4M+' },
      { label: 'Creator Features', value: '42' },
      { label: 'Launch Sell-Out', value: '72 hrs' },
    ],
    cover: {
      id: 'kraya-cover',
      type: 'photo',
      r2Key: 'clients/kraya/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1400&q=85',
      aspect: 'portrait',
      caption: 'Kraya Moksha — Editorial silhouette campaign',
    },
    gallery: [
      {
        id: 'kraya-photo-1',
        type: 'photo',
        r2Key: 'clients/kraya/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Studio beauty & bottle detail',
      },
      {
        id: 'kraya-photo-5',
        type: 'photo',
        r2Key: 'clients/kraya/photo-5.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Monochrome light & form study',
      },
      {
        id: 'kraya-photo-8',
        type: 'photo',
        r2Key: 'clients/kraya/photo-8.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Kraya Karma — Extrait de Parfum portrait',
      },
      {
        id: 'kraya-photo-10',
        type: 'photo',
        r2Key: 'clients/kraya/photo-10.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Editorial diptych lookbook',
      },
      {
        id: 'kraya-photo-11',
        type: 'photo',
        r2Key: 'clients/kraya/photo-11.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Signature bottle macro & styling',
      },
      {
        id: 'kraya-photo-12',
        type: 'photo',
        r2Key: 'clients/kraya/photo-12.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Campaign still — Karma',
      },
    ],
  },
  {
    slug: 'firangii-gujarati',
    index: '05',
    hasRealMedia: true,
    hasRealLogo: true,
    name: 'Firangii Gujarati',
    category: 'Cafes & Restrocafes',
    year: '2026',
    location: 'Modern Fusion Dining',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/firangii-gujarati/logo.jpg',
    logoSubtitle: 'MODERN HERITAGE',
    headline: 'Reimagining heritage flavours with bold contemporary culture.',
    summary:
      'High-impact food cinematography, creator table takeovers, and festive pop-up experiences blending nostalgic Gujarati soul with a modern editorial twist.',
    metrics: [
      { label: 'Campaign Impressions', value: '3.1M' },
      { label: 'Food Creators Hosted', value: '62' },
      { label: 'Direct Reservations', value: '+88%' },
    ],
    cover: {
      id: 'firangii-cover',
      type: 'photo',
      r2Key: 'clients/firangii-gujarati/cover.jpg',
      fallbackUrl: '',
      aspect: 'landscape',
      caption: 'Firangii Gujarati — Signature culinary showcase',
    },
    gallery: [
      {
        id: 'firangii-photo-1',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-1.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 01',
      },
      {
        id: 'firangii-photo-2',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-2.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 02',
      },
      {
        id: 'firangii-photo-3',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-3.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 03',
      },
      {
        id: 'firangii-photo-4',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-4.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 04',
      },
      {
        id: 'firangii-photo-5',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-5.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 05',
      },
      {
        id: 'firangii-photo-6',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-6.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 06',
      },
      {
        id: 'firangii-photo-7',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-7.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 07',
      },
      {
        id: 'firangii-photo-8',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-8.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 08',
      },
      {
        id: 'firangii-photo-9',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-9.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 09',
      },
      {
        id: 'firangii-photo-10',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-10.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 10',
      },
      {
        id: 'firangii-photo-11',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-11.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 11',
      },
      {
        id: 'firangii-photo-12',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-12.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 12',
      },
      {
        id: 'firangii-photo-13',
        type: 'photo',
        r2Key: 'clients/firangii-gujarati/photo-13.jpg',
        fallbackUrl: '',
        aspect: 'portrait',
        caption: 'Firangii Gujarati — Editorial food still 13',
      },
    ],
  },
  {
    slug: 'eloura',
    index: '06',
    hasRealLogo: true,
    name: 'Eloura',
    category: 'Cafes & Restrocafes',
    year: '2026',
    location: 'Contemporary Lounge',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/eloura/logo.png',
    logoScale: 1.45,
    logoSubtitle: 'CAFE & LOUNGE',
    headline: 'Elevated day-to-night aesthetic built for shareable moments.',
    summary:
      'From pre-launch teaser campaigns to creator-hosted golden hour brunches, we shaped Eloura into an aspirational lifestyle hangout.',
    metrics: [
      { label: 'Launch Week Reach', value: '1.5M' },
      { label: 'UGC Pieces Created', value: '340+' },
      { label: 'PR Mentions', value: '19' },
    ],
    cover: {
      id: 'eloura-cover',
      type: 'photo',
      r2Key: 'clients/eloura/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1400&q=85',
      aspect: 'landscape',
      caption: 'Golden hour brunch & interior story',
    },
    gallery: [
      {
        id: 'eloura-reel-1',
        type: 'video',
        r2Key: 'clients/eloura/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Launch Teaser Cut',
      },
      {
        id: 'eloura-photo-1',
        type: 'photo',
        r2Key: 'clients/eloura/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Artisanal pastry & pour series',
      },
    ],
  },
  {
    slug: 'kavish',
    index: '07',
    name: 'Kavish',
    category: 'Cafes & Restrocafes',
    year: '2025',
    location: 'Specialty Cafe',
    services: ['Digital Marketing', 'Influencer Marketing'],
    logoR2Key: 'clients/kavish/logo.png',
    logoSubtitle: 'SPECIALTY BREW',
    headline: 'Poetic storytelling meets high-conversion social growth.',
    summary:
      'Performance-backed Meta campaigns paired with intimate creator storytelling that turned Kavish into a beloved neighborhood staple.',
    metrics: [
      { label: 'ROAS on Local Ads', value: '5.4x' },
      { label: 'Reel Shares', value: '42K+' },
      { label: 'Follower Growth', value: '+190%' },
    ],
    cover: {
      id: 'kavish-cover',
      type: 'photo',
      r2Key: 'clients/kavish/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1400&q=85',
      aspect: 'portrait',
      caption: 'Editorial coffee craft & tabletop framing',
    },
    gallery: [
      {
        id: 'kavish-reel-1',
        type: 'video',
        r2Key: 'clients/kavish/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Barista Craft Feature',
      },
      {
        id: 'kavish-photo-1',
        type: 'photo',
        r2Key: 'clients/kavish/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Seasonal menu lookbook stills',
      },
    ],
  },
  {
    slug: 'gauri-saree',
    index: '08',
    name: 'Gauri Saree',
    category: 'Fashion',
    year: '2026',
    location: 'Luxury Ethnic Couture',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/gauri-saree/logo.png',
    logoSubtitle: 'COUTURE DRAPES',
    headline: 'Editorial luxury lookbooks & bridal creator storytelling.',
    summary:
      'High-fashion campaign direction, festive trunk show activations, and tier-1 fashion creator collaborations celebrating timeless Indian craftsmanship.',
    metrics: [
      { label: 'Campaign Views', value: '4.6M+' },
      { label: 'Fashion Creators', value: '35' },
      { label: 'Festive Inquiry Lift', value: '+140%' },
    ],
    cover: {
      id: 'gauri-cover',
      type: 'photo',
      r2Key: 'clients/gauri-saree/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1400&q=85',
      aspect: 'portrait',
      caption: 'Festive couture drape editorial lookbook',
    },
    gallery: [
      {
        id: 'gauri-reel-1',
        type: 'video',
        r2Key: 'clients/gauri-saree/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Bridal Collection Motion Film',
      },
      {
        id: 'gauri-photo-1',
        type: 'photo',
        r2Key: 'clients/gauri-saree/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=85',
        aspect: 'portrait',
        caption: 'Textile weave & zari detail photography',
      },
    ],
  },
  {
    slug: 'vellorea',
    index: '09',
    hasRealLogo: true,
    name: 'Vellorea',
    category: 'Florist',
    year: '2026',
    location: 'Luxury Floral Atelier',
    services: ['Digital Marketing', 'Influencer Marketing', 'Event Marketing'],
    logoR2Key: 'clients/vellorea/logo.png',
    logoSubtitle: 'INSPIRED BY NATURE',
    headline: 'Botanical luxury framed like a Parisian fashion house.',
    summary:
      'Elevated floral design into an editorial luxury brand through sculptural bouquet films, influencer gifting moments, and bespoke brand pop-up installations.',
    metrics: [
      { label: 'Gifting Conversions', value: '+115%' },
      { label: 'Viral Bouquet Reels', value: '1.9M' },
      { label: 'Event Installations', value: '24' },
    ],
    cover: {
      id: 'vellorea-cover',
      type: 'photo',
      r2Key: 'clients/vellorea/cover.jpg',
      fallbackUrl:
        'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=1400&q=85',
      aspect: 'portrait',
      caption: 'Sculptural monochrome-framed floral campaign',
    },
    gallery: [
      {
        id: 'vellorea-reel-1',
        type: 'video',
        r2Key: 'clients/vellorea/reel-1.mp4',
        fallbackUrl: '',
        posterFallback:
          'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=1000&q=85',
        aspect: 'portrait',
        caption: '9:16 Atelier Stem-to-Bouquet Film',
      },
      {
        id: 'vellorea-photo-1',
        type: 'photo',
        r2Key: 'clients/vellorea/photo-1.jpg',
        fallbackUrl:
          'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=85',
        aspect: 'landscape',
        caption: 'Bespoke floral pop-up & event styling',
      },
    ],
  },
];

export interface ServiceItem {
  number: string;
  title: ServicePillar;
  tagline: string;
  description: string;
  deliverables: string[];
  accentMetric: string;
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Digital Marketing',
    tagline: 'Editorial content engines built for obsession and conversion.',
    description:
      'We architect high-aesthetic social feeds, short-form video reels, paid Meta/Google acquisition funnels, and brand positioning that make hospitality, fashion, and lifestyle brands impossible to scroll past.',
    deliverables: [
      'Social Media Strategy & Direction',
      'Reels & Short-Form Video Production',
      'Editorial Photography & Art Direction',
      'Paid Performance Ads & Funnel Scaling',
      'Monthly Analytics & Creative Iteration',
    ],
    accentMetric: '18M+ Organic & Paid Views',
  },
  {
    number: '02',
    title: 'Influencer Marketing',
    tagline: 'Cultural credibility through handpicked tastemakers.',
    description:
      'No generic shoutouts. We cast aesthetic-aligned food, fashion, and lifestyle creators, script authentic storytelling angles, manage gifting & table takeovers, and track measurable footfall and sales.',
    deliverables: [
      'Creator Casting & Aesthetic Vetting',
      'Curated Tasting & Gifting Campaigns',
      'End-to-End Briefing & Production',
      'Creator Whitelisting & Paid Amplification',
      'ROI, Reach & Conversion Attribution',
    ],
    accentMetric: '250+ Vetted Tastemakers',
  },
  {
    number: '03',
    title: 'Event Marketing',
    tagline: 'Experiences engineered to be filmed, shared, and remembered.',
    description:
      'From sold-out cafe launch nights and supper clubs to luxury couture trunk shows and floral pop-ups — we design, promote, and capture live moments that spill across every social feed in the city.',
    deliverables: [
      'Launch Nights & Brand Pop-Ups',
      'VIP Guestlist & Creator Invitations',
      'On-Ground Real-Time Reel Coverage',
      'Experiential Set & Photo-Op Direction',
      'Post-Event Aftermovies & PR Buzz',
    ],
    accentMetric: '40+ Sold-Out Activations',
  },
];
