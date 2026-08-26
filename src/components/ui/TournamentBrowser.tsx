'use client';

import { useState, useMemo } from 'react';
import { TournamentCard } from '@/components/ui/TournamentCard';
import { Trophy, Search, X } from 'lucide-react';
import type { TournamentPublic, TournamentMode } from '@/lib/supabase/types';

const STATUS_GROUPS = [
  { key: 'live',      label: '🔴 Live Now' },
  { key: 'open',      label: '🟢 Open for Registration' },
  { key: 'upcoming',  label: '🔵 Upcoming' },
  { key: 'completed', label: '✅ Completed' },
] as const;

const MODES: { value: TournamentMode | 'all'; label: string }[] = [
  { value: 'all',   label: 'All Modes' },
  { value: 'solo',  label: 'Solo' },
  { value: 'duo',   label: 'Duo' },
  { value: 'squad', label: 'Squad' },
];

const FEE_FILTERS = [
  { value: 'all',  label: 'Any Fee' },
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
];

interface Props {
  tournaments: TournamentPublic[];
}

export function TournamentBrowser({ tournaments }: Props) {
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<TournamentMode | 'all'>('all');
  const [feeFilter, setFeeFilter] = useState<'all' | 'free' | 'paid'>('all');

  const filtered = useMemo(() => {
    return tournaments.filter(t => {
      const matchesQuery = !query.trim() || t.title.toLowerCase().includes(query.toLowerCase());
      const matchesMode = modeFilter === 'all' || t.mode === modeFilter;
      const matchesFee =
        feeFilter === 'all' ||
        (feeFilter === 'free' && t.entry_fee === 0) ||
        (feeFilter === 'paid' && t.entry_fee > 0);
      return matchesQuery && matchesMode && matchesFee;
    });
  }, [tournaments, query, modeFilter, feeFilter]);

  const byStatus = (status: string) => filtered.filter(t => t.status === status);
  const hasResults = filtered.length > 0;
  const isFiltering = query || modeFilter !== 'all' || feeFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setModeFilter('all');
    setFeeFilter('all');
  };

  return (
    <div>
      {/* Search + Filters */}
      <div className="mb-8 space-y-3">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search tournaments..."
            className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-colors"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2">
          {MODES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setModeFilter(value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                modeFilter === value
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600'
              }`}
            >
              {label}
            </button>
          ))}
          <div className="w-px bg-gray-800 mx-1" />
          {FEE_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFeeFilter(value as typeof feeFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                feeFilter === value
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20'
                  : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600'
              }`}
            >
              {label}
            </button>
          ))}
          {isFiltering && (
            <button
              onClick={clearFilters}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-1.5 border border-transparent hover:border-red-500/20"
            >
              <X className="w-3 h-3" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {!hasResults ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl py-16 text-center">
          <Search className="w-10 h-10 text-gray-700 mx-auto mb-3" />
          <p className="text-white font-bold mb-1">No tournaments found</p>
          <p className="text-gray-500 text-sm">
            {isFiltering ? 'Try adjusting your filters' : 'Check back soon for upcoming events!'}
          </p>
          {isFiltering && (
            <button onClick={clearFilters} className="mt-4 text-emerald-400 text-sm hover:text-emerald-300">
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {STATUS_GROUPS.map(({ key, label }) => {
            const items = byStatus(key);
            if (items.length === 0) return null;
            return (
              <section key={key}>
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  {label}
                  <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded-full">
                    {items.length}
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map(t => (
                    <TournamentCard key={t.id} tournament={t} href={`/tournaments/${t.id}`} />
                  ))}
                </div>
              </section>
            );
          })}

          {/* Show unmatched statuses at bottom if any */}
          {(() => {
            const knownStatuses = STATUS_GROUPS.map(s => s.key);
            const others = filtered.filter(t => !knownStatuses.includes(t.status as typeof STATUS_GROUPS[number]['key']));
            if (others.length === 0) return null;
            return (
              <section>
                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Other</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {others.map(t => (
                    <TournamentCard key={t.id} tournament={t} href={`/tournaments/${t.id}`} />
                  ))}
                </div>
              </section>
            );
          })()}
        </div>
      )}
    </div>
  );
}
