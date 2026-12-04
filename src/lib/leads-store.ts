import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import type { Lead } from './types';

const REPO_DATA_FILE = path.join(process.cwd(), 'data', 'leads.json');
const DATA_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), 'the-bull-fitness-leads.json')
  : REPO_DATA_FILE;

export const SEED_LEADS: Lead[] = [
  {
    id: 'tb-101',
    name: 'Harshvardhan Mewada',
    phone: '+91 98264 31209',
    goal: 'Muscle Gain',
    shift: 'Evening (4:00 PM - 10:00 PM)',
    isStudent: true,
    status: 'New Trial',
    source: 'Website Trial Pass',
    createdAt: '12 mins ago',
    notes: 'B.Com 2nd Yr student. Wants evening batch with 2 classmates.',
  },
  {
    id: 'tb-102',
    name: 'Priyanka Rathore',
    phone: '+91 94253 88412',
    goal: "Women's Batch",
    shift: 'Morning (6:00 AM - 10:45 AM)',
    isStudent: false,
    status: 'New Trial',
    source: 'Website Trial Pass',
    createdAt: '45 mins ago',
    notes: 'Chanakyapuri resident near Sai Mandir. Interested in morning cardio & Zumba.',
  },
  {
    id: 'tb-103',
    name: 'Ankit Parmar',
    phone: '+91 97521 60498',
    goal: 'Fat Loss',
    shift: 'Morning (6:00 AM - 10:45 AM)',
    isStudent: true,
    status: 'WhatsApp Sent',
    source: 'Website Trial Pass',
    createdAt: 'Yesterday',
    notes: 'Student lead. Sent 1-day trial pass for tomorrow 7:00 AM.',
  },
  {
    id: 'tb-104',
    name: 'Sneha Chouhan',
    phone: '+91 99812 45011',
    goal: 'Dance & Yoga',
    shift: 'Evening (4:00 PM - 10:00 PM)',
    isStudent: true,
    status: 'Trial Visited',
    source: 'Walk-In Desk',
    createdAt: '2 days ago',
    notes: 'Attended evening Zumba trial. Quoted ₹2,000 Quarterly Student Offer via GPay.',
  },
  {
    id: 'tb-105',
    name: 'Vikram Singh Thakur',
    phone: '+91 98930 77145',
    goal: 'Muscle Gain',
    shift: 'Evening (4:00 PM - 10:00 PM)',
    isStudent: false,
    status: 'Joined',
    source: 'Website Trial Pass',
    createdAt: '3 days ago',
    notes: 'Joined 3 Months Quarterly Transformation Plan. Paid ₹2,500 via Google Pay.',
  },
];

let writeChain: Promise<unknown> = Promise.resolve();

async function ensureDataFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch {
    let initial = SEED_LEADS;
    if (DATA_FILE !== REPO_DATA_FILE) {
      try {
        const repoRaw = await fs.readFile(REPO_DATA_FILE, 'utf-8');
        const parsed = JSON.parse(repoRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          initial = parsed as Lead[];
        }
      } catch {
        // Use SEED_LEADS fallback
      }
    }
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

export async function readLeads(): Promise<Lead[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Lead[];
    }
  } catch {
    // Fallback to seed if corrupted
  }
  await writeLeads(SEED_LEADS);
  return [...SEED_LEADS];
}

export async function writeLeads(leads: Lead[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(leads, null, 2), 'utf-8');
}

export function withLeadsLock<T>(
  fn: (leads: Lead[]) => Promise<{ leads?: Lead[]; result: T }>
): Promise<T> {
  const next = writeChain.then(async () => {
    const current = await readLeads();
    const { leads: updated, result } = await fn(current);
    if (updated) {
      await writeLeads(updated);
    }
    return result;
  });
  writeChain = next.catch(() => {});
  return next;
}
