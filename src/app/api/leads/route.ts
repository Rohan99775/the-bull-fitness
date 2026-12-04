import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import { readLeads, withLeadsLock } from '@/lib/leads-store';
import type { Lead } from '@/lib/types';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!(await verifySessionToken(token))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const leads = await readLeads();
  return NextResponse.json({ leads });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<Lead>;
    const name = String(body.name ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const goal = String(body.goal ?? 'Muscle Gain').trim();
    const shift = String(body.shift ?? 'Evening (4:00 PM - 10:00 PM)').trim();
    const isStudent = Boolean(body.isStudent);

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Full Name and WhatsApp Number are required.' },
        { status: 400 }
      );
    }

    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const isOwner = await verifySessionToken(token);

    const source =
      isOwner && body.source === 'Walk-In Desk' ? 'Walk-In Desk' : 'Website Trial Pass';

    const defaultNotes =
      source === 'Walk-In Desk'
        ? 'Logged at Chanakyapuri front desk.'
        : isStudent
        ? 'Claimed 1-Day Trial Pass with Student ID offer.'
        : 'Claimed 1-Day Trial Pass via website.';

    const newLead: Lead = {
      id: `tb-${Date.now()}`,
      name,
      phone,
      goal,
      shift,
      isStudent,
      status: 'New Trial',
      source,
      createdAt: 'Just now',
      notes: typeof body.notes === 'string' && body.notes.trim() ? body.notes.trim() : defaultNotes,
    };

    await withLeadsLock(async (leads) => ({
      leads: [newLead, ...leads],
      result: newLead,
    }));

    return NextResponse.json({ lead: newLead }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create lead.' }, { status: 400 });
  }
}
