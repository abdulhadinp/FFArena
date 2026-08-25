import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Trophy, Users, DollarSign, Calendar } from 'lucide-react';

export const metadata: Metadata = { title: 'Admin Overview' };

export default async function AdminOverviewPage() {
  const adminClient = createAdminClient();

  const [
    { count: totalTournaments },
    { count: totalRegistrations },
    { count: confirmedRegistrations },
    { data: tournaments },
  ] = await Promise.all([
    adminClient.from('tournaments').select('*', { count: 'exact', head: true }),
    adminClient.from('registrations').select('*', { count: 'exact', head: true }),
    adminClient.from('registrations').select('*', { count: 'exact', head: true }).eq('status', 'confirmed'),
    adminClient
      .from('tournaments')
      .select('entry_fee, slots_filled, status')
      .in('status', ['open', 'upcoming', 'live']),
  ]);

  const upcomingCount = (tournaments || []).filter(
    (t: { status: string }) => t.status === 'upcoming' || t.status === 'open'
  ).length;

  const revenueEstimate = (tournaments || []).reduce(
    (sum: number, t: { entry_fee: number; slots_filled: number; status: string }) =>
      sum + (t.entry_fee * t.slots_filled),
    0
  );

  const stats = [
    { label: 'Total Tournaments', value: totalTournaments ?? 0, icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
    { label: 'Total Registrations', value: totalRegistrations ?? 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Confirmed Entries', value: confirmedRegistrations ?? 0, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Upcoming Tournaments', value: upcomingCount, icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Est. Revenue', value: `Rs. ${revenueEstimate.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  ];

  return (
    <div className="p-6 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white mb-1">Admin Overview</h1>
        <p className="text-gray-500 text-sm">Platform statistics at a glance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`bg-gray-900 border rounded-2xl p-5 ${bg}`}>
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${bg}`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className={`text-2xl font-black ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h2 className="font-bold text-white mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/control/arena-ops/tournaments/new"
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            + New Tournament
          </a>
          <a
            href="/control/arena-ops/tournaments"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-semibold rounded-lg border border-gray-700 transition-colors"
          >
            Manage Tournaments
          </a>
          <a
            href="/control/arena-ops/settings"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-semibold rounded-lg border border-gray-700 transition-colors"
          >
            Platform Settings
          </a>
        </div>
      </div>
    </div>
  );
}
