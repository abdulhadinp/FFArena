import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { TournamentBrowser } from '@/components/ui/TournamentBrowser';
import type { TournamentPublic } from '@/lib/supabase/types';

export const metadata: Metadata = { title: 'Tournaments — FFArena' };
export const revalidate = 60; // Cache for 60 seconds

export default async function DashboardPage() {
  const supabase = createAdminClient();

  const { data: tournaments, error } = await supabase
    .from('tournaments_public')
    .select('*')
    .not('status', 'eq', 'cancelled')
    .order('start_time', { ascending: true });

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

      <TournamentBrowser tournaments={(tournaments || []) as TournamentPublic[]} />
    </div>
  );
}
