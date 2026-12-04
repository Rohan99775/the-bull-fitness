import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import { readLeads, withLeadsLock } from '@/lib/leads-store';
import type { LeadStatus } from '@/lib/types';

const VALID_STATUSES: LeadStatus[] = ['New Trial', 'WhatsApp Sent', 'Trial Visited', 'Joined'];

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!(await verifySessionToken(token))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const leads = await readLeads();
  const lead = leads.find((l) => l.id === id);

  if (!lead) {
    return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
  }

  return NextResponse.json({ lead });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!(await verifySessionToken(token))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: string; notes?: string };

    if (body.status !== undefined && !VALID_STATUSES.includes(body.status as LeadStatus)) {
      return NextResponse.json({ error: 'Invalid status value.' }, { status: 400 });
    }

    const updatedLead = await withLeadsLock(async (leads) => {
      const idx = leads.findIndex((l) => l.id === id);
      if (idx === -1) {
        return { result: null };
      }

      const current = leads[idx];
      const nextLead = {
        ...current,
        ...(body.status !== undefined ? { status: body.status as LeadStatus } : {}),
        ...(body.notes !== undefined ? { notes: String(body.notes) } : {}),
      };

      const nextLeads = [...leads];
      nextLeads[idx] = nextLead;

      return { leads: nextLeads, result: nextLead };
    });

    if (!updatedLead) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }

    return NextResponse.json({ lead: updatedLead });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!(await verifySessionToken(token))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;

  const deleted = await withLeadsLock(async (leads) => {
    const exists = leads.some((l) => l.id === id);
    if (!exists) {
      return { result: false };
    }
    return {
      leads: leads.filter((l) => l.id !== id),
      result: true,
    };
  });

  if (!deleted) {
    return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id });
}
