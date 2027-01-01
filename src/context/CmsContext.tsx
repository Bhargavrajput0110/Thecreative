import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { CLIENTS } from '../data/clients';
import { SHOWREEL_R2_KEY } from '../lib/r2';
import type { CmsSiteConfig } from '../types/cms';

export const DEFAULT_CMS_CONFIG: CmsSiteConfig = {
  hero: {
    title: 'The Creative',
    location: 'Vadodara, India',
    disciplinesLine: 'Digital · Influencer · Event Marketing',
    overlayTitle: 'Culture in Motion',
    showreelR2Key: SHOWREEL_R2_KEY,
  },
  about: {
    headline: 'A creative house rooted in Vadodara, built for brands people talk about.',
    description:
      'The Creative Social House is a multidisciplinary marketing studio working at the intersection of editorial direction, motion storytelling, creator culture, and live experiences. From neighbourhood restrocafes and specialty roasters to couture labels, fragrance houses, and floral ateliers — we turn everyday touchpoints into lasting cultural presence.',
    photos: [
      '/images/about/founder-portrait.jpg',
      '/images/about/studio-flatlay.jpg',
      '/images/about/creative-direction.jpg',
    ],
    photoCaptions: [
      '01 / The Creative Social House',
      '02 / Studio Notes',
      '03 / Direction',
    ],
  },
  clients: CLIENTS,
};

interface CmsContextValue {
  cms: CmsSiteConfig;
  setCms: (next: CmsSiteConfig) => void;
}

const CmsContext = createContext<CmsContextValue>({
  cms: DEFAULT_CMS_CONFIG,
  setCms: () => {},
});

function mergeCmsConfig(raw: Partial<CmsSiteConfig> | null): CmsSiteConfig {
  if (!raw) return DEFAULT_CMS_CONFIG;
  return {
    hero: {
      ...DEFAULT_CMS_CONFIG.hero,
      ...(raw.hero || {}),
    },
    about: {
      ...DEFAULT_CMS_CONFIG.about,
      ...(raw.about || {}),
      photos:
        Array.isArray(raw.about?.photos) && raw.about.photos.length === 3
          ? raw.about.photos
          : DEFAULT_CMS_CONFIG.about.photos,
      photoCaptions:
        Array.isArray(raw.about?.photoCaptions) &&
        raw.about.photoCaptions.length === 3
          ? raw.about.photoCaptions
          : DEFAULT_CMS_CONFIG.about.photoCaptions,
    },
    clients:
      Array.isArray(raw.clients) && raw.clients.length > 0
        ? raw.clients
        : DEFAULT_CMS_CONFIG.clients,
    updatedAt: raw.updatedAt,
  };
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [cms, setCms] = useState<CmsSiteConfig>(DEFAULT_CMS_CONFIG);

  useEffect(() => {
    let active = true;
    fetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.config) {
          setCms(mergeCmsConfig(data.config));
        }
      })
      .catch(() => {
        // Silently keep bundled defaults if offline or local dev without API
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CmsContext.Provider value={{ cms, setCms }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  return useContext(CmsContext);
}

