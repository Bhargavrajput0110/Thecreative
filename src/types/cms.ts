import type { ClientWork } from '../data/clients';

export interface CmsHeroConfig {
  title: string;
  location: string;
  disciplinesLine: string;
  overlayTitle: string;
  showreelR2Key: string;
}

export interface CmsAboutConfig {
  headline: string;
  description: string;
  photos: [string, string, string];
  photoCaptions: [string, string, string];
}

export interface CmsSiteConfig {
  hero: CmsHeroConfig;
  about: CmsAboutConfig;
  clients: ClientWork[];
  updatedAt?: string;
}

