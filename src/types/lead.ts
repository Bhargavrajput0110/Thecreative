export type LeadStatus = 'New' | 'Contacted' | 'Proposal' | 'Won' | 'Lost';
export type LeadTier = 'Hot' | 'Warm' | 'Cold';

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Proposal',
  'Won',
  'Lost',
];

export interface LeadAiFactor {
  label: string;
  value: number;
  detail: string;
}

export interface LeadAiIntelligence {
  score: number;
  conversionProbability: number;
  tier: LeadTier;
  detectedKeywords: string[];
  recommendedServices: string[];
  suggestedRetainer: string;
  modelVersion: string;
  factors: LeadAiFactor[];
}

export interface LeadActivity {
  at: string;
  type: 'created' | 'stage' | 'note' | 'ai' | 'followup';
  text: string;
}

export interface LeadAiPitch {
  engine: string;
  whatsappPitch: string;
  emailSubject: string;
  emailBody: string;
  campaignIdeas: string[];
}

export interface Lead {
  id: string;
  name: string;
  brand: string;
  contact: string;
  vertical: string;
  services: string[];
  message: string;
  status: LeadStatus;
  notes: string;
  estimatedValue?: string;
  followUpDate?: string;
  assignee?: string;
  source?: string;
  ai?: LeadAiIntelligence;
  activities?: LeadActivity[];
  createdAt: string;
  updatedAt: string;
}
