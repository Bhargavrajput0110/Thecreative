export type LeadStatus = 'New' | 'Contacted' | 'Proposal' | 'Won' | 'Lost';

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Proposal',
  'Won',
  'Lost',
];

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
  source?: string;
  createdAt: string;
  updatedAt: string;
}

