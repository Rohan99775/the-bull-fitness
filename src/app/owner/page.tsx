import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import { readLeads } from '@/lib/leads-store';
import { OwnerDashboard } from '@/components/OwnerDashboard';

export const dynamic = 'force-dynamic';

export default async function OwnerPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = await verifySessionToken(token);

  if (!isAuthenticated) {
    redirect('/login');
  }

  const leads = await readLeads();
  return <OwnerDashboard initialLeads={leads} />;
}
