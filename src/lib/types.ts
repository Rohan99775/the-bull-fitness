export type LeadStatus = 'New Trial' | 'WhatsApp Sent' | 'Trial Visited' | 'Joined';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  goal: string;
  shift: string;
  isStudent: boolean;
  status: LeadStatus;
  source: string;
  createdAt: string;
  notes: string;
}

export interface ToastItem {
  id: string;
  title: string;
  msg: string;
}
