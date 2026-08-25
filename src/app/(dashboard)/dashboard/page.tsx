import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { TournamentCard } from '@/components/ui/TournamentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Trophy } from 'lucide-react';
import type { TournamentPublic } from '@/lib/supabase/types';

export const metadata: Metadata = { title: 'Dashboard' };

const STATUS_GROUPS = [
  { key: 'open',      label: '🟢 Open for Registration', empty: 'No tournaments open right now. Check back soon!' },
  { key: 'upcoming',  label: '🔵 Upcoming',               empty: 'No upcoming tournaments scheduled.' },
  { key: 'live',      label: '🔴 Live Now',               empty: '' },
  { key: 'completed', label: '✅ Completed',              empty: '' },
] as const;

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: tournaments, error } = await supabase
    .from('tournaments_public')
    .select('*')
    .not('status', 'eq', 'cancelled')
    .order('start_time', { ascending: true });

  const byStatus = (status: string) =>
    (tournaments || []).filter((t: TournamentPublic) => t.status === status);

  const hasAny = (tournaments || []).length > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1.5">Tournaments</h1>
        <p className="text-gray-500 text-sm">Browse and register for active competitions</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400 mb-6">
          Failed to load tournaments. Please refresh.
        </div>
      )}

      {!hasAny && !error ? (
        <EmptyState
          icon={<Trophy className="w-12 h-12 text-gray-600" />}
          title="No tournaments available"
          description="No tournaments are scheduled right now. Check back soon!"
        />
      ) : (
        <div className="space-y-10">
          {STATUS_GROUPS.map(({ key, label, empty }) => {
            const items = byStatus(key);
            if (items.length === 0 && !empty) return null;
            return (
              <section key={key}>
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  {label}
                  <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full">
                    {items.length}
                  </span>
                </h2>
                {items.length === 0 ? (
                  <p className="text-sm text-gray-600 pl-1">{empty}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((t: TournamentPublic) => (
                      <TournamentCard
                        key={t.id}
                        tournament={t}
                        href={`/tournaments/${t.id}`}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
