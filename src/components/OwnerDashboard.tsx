'use client';

import { useState, useCallback, useRef, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ToastContainer } from '@/components/ToastContainer';
import type { Lead, LeadStatus, ToastItem } from '@/lib/types';

type OwnerFilter = 'All' | 'New Trial' | 'Student' | 'Morning' | 'Evening';

const STATUS_OPTIONS: LeadStatus[] = ['New Trial', 'WhatsApp Sent', 'Trial Visited', 'Joined'];

const STATUS_CLASSES: Record<LeadStatus, string> = {
  'New Trial': 'bg-crimson/20 text-crimson border-crimson/40',
  'WhatsApp Sent': 'bg-sky-500/20 text-sky-300 border-sky-400/40',
  'Trial Visited': 'bg-goldVolt/20 text-goldVolt border-goldVolt/40',
  Joined: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
};

interface OwnerDashboardProps {
  initialLeads: Lead[];
}

export function OwnerDashboard({ initialLeads }: OwnerDashboardProps) {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [currentFilter, setCurrentFilter] = useState<OwnerFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Note draft state keyed by lead id so typing feels instant while auto-saving
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const noteTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // WhatsApp Preview Modal
  const [waModal, setWaModal] = useState<{ template: string; href: string } | null>(null);

  // Walk-In Modal
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [wiName, setWiName] = useState('');
  const [wiPhone, setWiPhone] = useState('');
  const [wiShift, setWiShift] = useState('Morning (6:00 AM - 10:45 AM)');
  const [wiGoal, setWiGoal] = useState('Muscle Gain');
  const [wiStudent, setWiStudent] = useState(false);
  const [wiSubmitting, setWiSubmitting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const showToast = useCallback((title: string, msg: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, msg }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // KPI calculations
  const totalLeads = leads.length;
  const studentLeads = leads.filter((l) => l.isStudent).length;
  const pendingLeads = leads.filter((l) => l.status === 'New Trial').length;
  const joinedLeads = leads.filter((l) => l.status === 'Joined').length;

  // Filtered leads
  const query = searchQuery.toLowerCase().trim();
  const filteredLeads = leads.filter((lead) => {
    let matchFilter = true;
    if (currentFilter === 'New Trial') matchFilter = lead.status === 'New Trial';
    else if (currentFilter === 'Student') matchFilter = lead.isStudent;
    else if (currentFilter === 'Morning') matchFilter = lead.shift.toLowerCase().includes('morning');
    else if (currentFilter === 'Evening') matchFilter = lead.shift.toLowerCase().includes('evening');

    const matchQuery =
      !query ||
      lead.name.toLowerCase().includes(query) ||
      lead.phone.toLowerCase().includes(query) ||
      lead.goal.toLowerCase().includes(query);

    return matchFilter && matchQuery;
  });

  const handleUnauthorized = useCallback(() => {
    router.push('/login');
    router.refresh();
  }, [router]);

  const updateLeadStatus = async (id: string, status: LeadStatus) => {
    const target = leads.find((l) => l.id === id);
    if (!target) return;

    // Optimistic update
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));

    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!res.ok) throw new Error('Update failed');

      showToast('Status Updated', `${target.name} marked as "${status}".`);
    } catch {
      // Revert on failure
      setLeads((prev) => prev.map((l) => (l.id === id ? target : l)));
      showToast('Error', 'Could not save status update.');
    }
  };

  const persistLeadNote = async (lead: Lead, noteValue: string) => {
    if (noteValue === lead.notes) return;

    setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, notes: noteValue } : l)));

    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: noteValue }),
      });

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!res.ok) throw new Error('Save failed');

      showToast('Note Saved', `Updated note for ${lead.name}.`);
    } catch {
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? lead : l)));
      showToast('Error', 'Could not save note.');
    }
  };

  const handleNoteChange = (lead: Lead, value: string) => {
    setNoteDrafts((prev) => ({ ...prev, [lead.id]: value }));

    if (noteTimersRef.current[lead.id]) {
      clearTimeout(noteTimersRef.current[lead.id]);
    }
    noteTimersRef.current[lead.id] = setTimeout(() => {
      void persistLeadNote(lead, value);
    }, 800);
  };

  const handleNoteBlur = (lead: Lead) => {
    if (noteTimersRef.current[lead.id]) {
      clearTimeout(noteTimersRef.current[lead.id]);
      delete noteTimersRef.current[lead.id];
    }
    const draft = noteDrafts[lead.id];
    if (draft !== undefined && draft !== lead.notes) {
      void persistLeadNote(lead, draft);
    }
  };

  const openWhatsAppPassPreview = async (lead: Lead) => {
    const template = `Namaste ${lead.name}! 💪\n\nYour *FREE 1-Day Trial Pass* at *The Bull Fitness Centre* (Sai Mandir Road Corner, Chanakyapuri, Sehore) is confirmed!\n\n• *Goal:* ${lead.goal}\n• *Shift:* ${lead.shift}${
      lead.isStudent
        ? '\n• *Special Offer:* Bring your Student ID to unlock 20% Student Discount!'
        : ''
    }\n\nShow this message at the reception desk. See you on the floor!`;

    const digits = lead.phone.replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const href = `https://wa.me/${waPhone}?text=${encodeURIComponent(template)}`;

    setWaModal({ template, href });

    if (lead.status === 'New Trial') {
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, status: 'WhatsApp Sent' } : l))
      );
      try {
        const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'WhatsApp Sent' }),
        });
        if (res.status === 401) {
          handleUnauthorized();
        }
      } catch {
        // Silent fallback
      }
    }
  };

  const copyWaTemplate = async () => {
    if (!waModal) return;
    try {
      await navigator.clipboard.writeText(waModal.template);
    } catch {
      const tempInput = document.createElement('textarea');
      tempInput.value = waModal.template;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
    }
    showToast('Copied!', 'WhatsApp pass message copied to clipboard.');
  };

  const handleWalkInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const name = wiName.trim();
    const phone = wiPhone.trim();
    if (!name || !phone) return;

    setWiSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          shift: wiShift,
          goal: wiGoal,
          isStudent: wiStudent,
          source: 'Walk-In Desk',
        }),
      });

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!res.ok) throw new Error('Failed to add walk-in lead');

      const data = (await res.json()) as { lead: Lead };
      setLeads((prev) => [data.lead, ...prev]);

      setWiName('');
      setWiPhone('');
      setWiShift('Morning (6:00 AM - 10:45 AM)');
      setWiGoal('Muscle Gain');
      setWiStudent(false);
      setWalkInOpen(false);
      showToast('Walk-In Added', `${name} added to Member Pipeline.`);
    } catch {
      showToast('Error', 'Could not save walk-in lead.');
    } finally {
      setWiSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <section id="owner-view" className="min-h-screen bg-obsidian pb-16">
        {/* Sticky Dashboard Header */}
        <header className="sticky top-0 z-40 bg-charcoal/95 backdrop-blur-md border-b border-white/10 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-crimson to-crimsonDark text-white flex items-center justify-center font-display font-bold text-lg tracking-wider shadow-lg border border-goldVolt/40 shrink-0">
                BULL
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold uppercase text-white leading-none">
                  THE BULL <span className="text-crimson">CRM</span>
                </h1>
                <div className="text-[11px] font-bold uppercase tracking-wider text-goldVolt mt-1">
                  Leads &amp; Trial Passes
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
              <button
                type="button"
                onClick={() => setWalkInOpen(true)}
                className="bg-crimson hover:bg-crimsonDark text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl crimson-glow transition-all"
              >
                + Add Walk-In / Call Lead
              </button>
              <Link
                href="/"
                className="px-4 py-2.5 rounded-xl bg-obsidian hover:bg-white/10 border border-white/15 text-gray-300 hover:text-white text-xs sm:text-sm font-bold transition-all"
              >
                View Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="px-4 py-2.5 rounded-xl bg-obsidian hover:bg-crimson/20 border border-white/15 hover:border-crimson/50 text-gray-200 hover:text-crimson text-xs sm:text-sm font-bold transition-all disabled:opacity-60"
              >
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            <div className="bg-charcoal rounded-2xl p-4 sm:p-5 border border-white/10">
              <div className="text-xs font-bold uppercase text-gray-400">Total Trial Requests</div>
              <div
                id="kpi-total"
                className="font-display text-3xl sm:text-4xl font-bold text-white mt-1"
              >
                {totalLeads}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Website + Desk inquiries</div>
            </div>

            <div className="bg-charcoal rounded-2xl p-4 sm:p-5 border border-goldVolt/40">
              <div className="text-xs font-bold uppercase text-goldVolt">Student Leads</div>
              <div
                id="kpi-students"
                className="font-display text-3xl sm:text-4xl font-bold text-goldVolt mt-1"
              >
                {studentLeads}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Valid Student ID</div>
            </div>

            <div className="bg-charcoal rounded-2xl p-4 sm:p-5 border border-crimson/40">
              <div className="text-xs font-bold uppercase text-crimson">Pending Follow-Ups</div>
              <div
                id="kpi-pending"
                className="font-display text-3xl sm:text-4xl font-bold text-crimson mt-1"
              >
                {pendingLeads}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Awaiting WhatsApp pass</div>
            </div>

            <div className="bg-charcoal rounded-2xl p-4 sm:p-5 border border-emerald-500/40">
              <div className="text-xs font-bold uppercase text-emerald-400">Converted Members</div>
              <div
                id="kpi-joined"
                className="font-display text-3xl sm:text-4xl font-bold text-emerald-400 mt-1"
              >
                {joinedLeads}
              </div>
              <div className="text-[11px] text-gray-500 mt-1">Active paid memberships</div>
            </div>
          </div>

          {/* Filter Pills & Search */}
          <div className="bg-charcoal rounded-2xl p-4 border border-white/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: 'All', label: 'All Leads', hover: 'hover:border-crimson' },
                  { key: 'New Trial', label: 'New Trial', hover: 'hover:border-crimson' },
                  { key: 'Student', label: '🎓 Students', hover: 'hover:border-goldVolt' },
                  { key: 'Morning', label: '🌅 Morning Shift', hover: 'hover:border-crimson' },
                  { key: 'Evening', label: '🌆 Evening Shift', hover: 'hover:border-crimson' },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCurrentFilter(item.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs transition-all ${
                    currentFilter === item.key
                      ? 'font-extrabold bg-crimson text-white'
                      : `font-bold bg-obsidian text-gray-300 border border-white/10 ${item.hover}`
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <input
                type="text"
                id="owner-search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student name or phone..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-obsidian border border-white/15 text-xs sm:text-sm text-white focus:border-goldVolt outline-none"
              />
              <svg
                className="w-4 h-4 text-gray-500 absolute left-3 top-2.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Leads Grid */}
          <div id="owner-leads-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLeads.length === 0 ? (
              <div className="col-span-full bg-charcoal rounded-2xl p-10 text-center border border-white/10 text-gray-400 text-sm">
                No matching leads found. Switch filter to <strong>All Leads</strong> or add a
                walk-in inquiry.
              </div>
            ) : (
              filteredLeads.map((lead) => {
                const badgeStyle = STATUS_CLASSES[lead.status] || STATUS_CLASSES['New Trial'];
                const noteValue =
                  noteDrafts[lead.id] !== undefined ? noteDrafts[lead.id] : lead.notes || '';

                return (
                  <div
                    key={lead.id}
                    className="bg-charcoal rounded-2xl p-5 border border-white/10 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl font-bold uppercase text-white">
                              {lead.name}
                            </h3>
                            {lead.isStudent && (
                              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-goldVolt/20 text-goldVolt border border-goldVolt/40">
                                🎓 Student
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            <strong className="text-gray-200">{lead.phone}</strong> • {lead.source}{' '}
                            ({lead.createdAt})
                          </div>
                        </div>

                        <select
                          value={lead.status}
                          onChange={(e) =>
                            void updateLeadStatus(lead.id, e.target.value as LeadStatus)
                          }
                          aria-label={`Status for ${lead.name}`}
                          className={`text-xs font-extrabold px-2.5 py-1.5 rounded-lg border bg-obsidian outline-none cursor-pointer ${badgeStyle}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 mt-4 bg-obsidian p-3 rounded-xl border border-white/5 text-xs">
                        <div>
                          <div className="text-[10px] uppercase text-gray-500 font-bold">
                            Fitness Goal
                          </div>
                          <div className="font-bold text-crimson mt-0.5">{lead.goal}</div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-gray-500 font-bold">
                            Preferred Shift
                          </div>
                          <div className="font-semibold text-gray-200 mt-0.5">{lead.shift}</div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-500 mb-1">
                          Owner / Trainer Note
                        </label>
                        <input
                          type="text"
                          value={noteValue}
                          onChange={(e) => handleNoteChange(lead, e.target.value)}
                          onBlur={() => handleNoteBlur(lead)}
                          className="w-full px-3 py-2 rounded-lg bg-obsidian border border-white/10 text-xs text-gray-300 focus:border-goldVolt outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <a
                        href={`tel:${lead.phone.replace(/\D/g, '')}`}
                        className="px-3.5 py-2 rounded-xl bg-obsidian hover:bg-white/10 border border-white/15 text-gray-200 text-xs font-bold"
                      >
                        📞 Call
                      </a>
                      <button
                        type="button"
                        onClick={() => void openWhatsAppPassPreview(lead)}
                        className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition-all"
                      >
                        💬 Send WhatsApp Pass
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* WhatsApp Pass Template Preview Modal */}
      {waModal && (
        <div
          id="wa-preview-modal"
          onClick={() => setWaModal(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-charcoal rounded-3xl max-w-md w-full p-6 border border-emerald-500/40 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="font-display text-xl font-bold uppercase text-emerald-400">
                WhatsApp Pass Template
              </div>
              <button
                type="button"
                onClick={() => setWaModal(null)}
                className="text-gray-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-gray-400">
              Ready-to-send message pre-filled with the member’s name, shift, and student offer:
            </p>
            <div className="bg-obsidian p-4 rounded-2xl border border-white/10 text-xs text-gray-200 whitespace-pre-line leading-relaxed">
              {waModal.template}
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => void copyWaTemplate()}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs"
              >
                📋 Copy Text
              </button>
              <a
                href={waModal.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs text-center"
              >
                💬 Open WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Add Walk-In Lead Modal */}
      {walkInOpen && (
        <div
          id="walkin-modal"
          onClick={() => setWalkInOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-charcoal rounded-3xl max-w-md w-full p-6 border border-white/15 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold uppercase text-white">
                Log Walk-In / Call Lead
              </h3>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="text-gray-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleWalkInSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={wiName}
                  onChange={(e) => setWiName(e.target.value)}
                  placeholder="e.g., Siddharth Jain"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-white text-sm outline-none focus:border-crimson"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={wiPhone}
                    onChange={(e) => setWiPhone(e.target.value)}
                    placeholder="98260XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-white text-sm outline-none focus:border-crimson"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 mb-1">
                    Shift
                  </label>
                  <select
                    value={wiShift}
                    onChange={(e) => setWiShift(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-white text-sm"
                  >
                    <option value="Morning (6:00 AM - 10:45 AM)">Morning</option>
                    <option value="Evening (4:00 PM - 10:00 PM)">Evening</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Goal</label>
                <select
                  value={wiGoal}
                  onChange={(e) => setWiGoal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-white/15 text-white text-sm"
                >
                  <option value="Muscle Gain">Strength &amp; Muscle Gain</option>
                  <option value="Fat Loss">Cardio &amp; Fat Loss</option>
                  <option value="Women's Batch">Women&apos;s Gym Batch</option>
                  <option value="Dance & Yoga">Zumba, Dance &amp; Yoga</option>
                </select>
              </div>
              <label className="flex items-center gap-2.5 text-xs text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wiStudent}
                  onChange={(e) => setWiStudent(e.target.checked)}
                  className="w-4 h-4 accent-goldVolt"
                />
                <span>Student (Valid Student ID)</span>
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={wiSubmitting}
                  className="bg-crimson text-white font-extrabold text-xs px-5 py-2.5 rounded-xl disabled:opacity-60"
                >
                  {wiSubmitting ? 'Saving...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
