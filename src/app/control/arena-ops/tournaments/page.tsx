import type { Metadata } from 'next';
import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { StatusBadge, ModeBadge } from '@/components/ui/Badge';
import { format } from 'date-fns';
import { Plus, Edit, Users, Key } from 'lucide-react';
import type { Tournament } from '@/lib/supabase/types';

export const metadata: Metadata = { title: 'Tournaments — Admin' };

export default async function AdminTournamentsPage() {
  const adminClient = createAdminClient();
  const { data: tournaments, error } = await adminClient
    .from('tournaments')
    .select('id, title, mode, status, start_time, max_slots, slots_filled, entry_fee, prize_pool')
    .order('start_time', { ascending: false });

  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white mb-1">Tournaments</h1>
          <p className="text-gray-500 text-sm">{(tournaments || []).length} total</p>
        </div>
        <Link
          href="/control/arena-ops/tournaments/new"
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-sm rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Tournament
        </Link>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400 mb-6">
          Error loading tournaments: {error.message}
        </div>
      )}

      {/* Desktop table */}
      <div className="hidden md:block bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tournament</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Mode</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Slots</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fee</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/50">
            {((tournaments || []) as Tournament[]).map((t: Tournament) => (
              <tr key={t.id} className="hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-semibold text-white text-sm">{t.title}</p>
                </td>
                <td className="px-4 py-4"><ModeBadge mode={t.mode} /></td>
                <td className="px-4 py-4"><StatusBadge status={t.status} /></td>
                <td className="px-4 py-4 text-sm text-gray-400">
                  {format(new Date(t.start_time), 'MMM d, h:mm a')}
                </td>
                <td className="px-4 py-4 text-sm text-gray-300">{t.slots_filled}/{t.max_slots}</td>
                <td className="px-4 py-4 text-sm text-emerald-400 font-medium">
                  {t.entry_fee === 0 ? 'Free' : `Rs. ${t.entry_fee}`}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/control/arena-ops/registrations/${t.id}`}
                      className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                      title="View Registrations"
                    >
                      <Users className="w-4 h-4" />
                    </Link>
                    <Link
                      href={`/control/arena-ops/tournaments/${t.id}/edit`}
                      className="p-1.5 text-gray-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      title="Edit Tournament"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {(tournaments || []).length === 0 && (
          <div className="py-12 text-center text-gray-500 text-sm">
            No tournaments yet.{' '}
            <Link href="/control/arena-ops/tournaments/new" className="text-emerald-400 hover:underline">
              Create the first one
            </Link>
          </div>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {((tournaments || []) as Tournament[]).map((t: Tournament) => (
          <div key={t.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <p className="font-bold text-white">{t.title}</p>
              <div className="flex gap-1.5">
                <StatusBadge status={t.status} />
                <ModeBadge mode={t.mode} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 mb-3">
              <span>{format(new Date(t.start_time), 'MMM d, h:mm a')}</span>
              <span>Slots: {t.slots_filled}/{t.max_slots}</span>
              <span className="text-emerald-400 font-medium">
                {t.entry_fee === 0 ? 'Free' : `Rs. ${t.entry_fee}`}
              </span>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/control/arena-ops/registrations/${t.id}`}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors"
              >
                <Users className="w-3.5 h-3.5" /> Registrations
              </Link>
              <Link
                href={`/control/arena-ops/tournaments/${t.id}/edit`}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium rounded-lg transition-colors"
              >
                <Edit className="w-3.5 h-3.5" /> Edit
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
