import Link from 'next/link';
import { format } from 'date-fns';
import { Users, Trophy, DollarSign, MapPin, Calendar, ChevronRight } from 'lucide-react';
import { StatusBadge, ModeBadge } from './Badge';
import { CountdownTimer } from './CountdownTimer';
import type { TournamentPublic } from '@/lib/supabase/types';
import { clsx } from 'clsx';

interface TournamentCardProps {
  tournament: TournamentPublic;
  href?: string;
  className?: string;
}

export function TournamentCard({ tournament, href, className }: TournamentCardProps) {
  const slotsPercent = tournament.max_slots > 0
    ? (tournament.slots_filled / tournament.max_slots) * 100
    : 0;

  const slotsLeft = tournament.max_slots - tournament.slots_filled;
  const isFull = slotsLeft <= 0;
  const isOpen = tournament.status === 'open';

  const CardContent = () => (
    <div className={clsx(
      'group relative bg-gray-900/80 border border-gray-800 rounded-xl overflow-hidden',
      'hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10',
      'transition-all duration-300',
      className
    )}>
      {/* Gradient top bar by status */}
      <div className={clsx('h-1 w-full', {
        'bg-gradient-to-r from-blue-500 to-blue-400': tournament.status === 'upcoming',
        'bg-gradient-to-r from-emerald-500 to-green-400': tournament.status === 'open',
        'bg-gradient-to-r from-red-500 to-orange-400': tournament.status === 'live',
        'bg-gray-700': tournament.status === 'completed' || tournament.status === 'cancelled',
      })} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-base leading-tight truncate group-hover:text-emerald-300 transition-colors">
              {tournament.title}
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5 flex-shrink-0">
            <StatusBadge status={tournament.status} />
            <ModeBadge mode={tournament.mode} />
          </div>
        </div>

        {/* Meta grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <MapPin className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
            <span className="truncate">{tournament.map}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Calendar className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
            <span className="truncate">{format(new Date(tournament.start_time), 'MMM d, h:mm a')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            <span className="text-emerald-400 font-semibold">
              {tournament.entry_fee === 0 ? 'Free' : `Rs. ${tournament.entry_fee}`}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Trophy className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0" />
            <span className="text-yellow-400 font-semibold">Rs. {tournament.prize_pool.toLocaleString()}</span>
          </div>
        </div>

        {/* Slots progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Users className="w-3.5 h-3.5" />
              <span>{tournament.slots_filled} / {tournament.max_slots} slots</span>
            </div>
            {isFull ? (
              <span className="text-xs text-red-400 font-medium">Full</span>
            ) : (
              <span className="text-xs text-gray-500">{slotsLeft} left</span>
            )}
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={clsx(
                'h-full rounded-full transition-all duration-500',
                slotsPercent >= 90 ? 'bg-red-500' : slotsPercent >= 70 ? 'bg-yellow-500' : 'bg-emerald-500'
              )}
              style={{ width: `${Math.min(100, slotsPercent)}%` }}
            />
          </div>
        </div>

        {/* Countdown */}
        {(tournament.status === 'upcoming' || tournament.status === 'open') && (
          <div className="flex items-center justify-between">
            <CountdownTimer targetDate={tournament.start_time} />
            {isOpen && !isFull && (
              <span className="text-xs font-medium text-emerald-400 flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
                Register <ChevronRight className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        <CardContent />
      </Link>
    );
  }

  return <CardContent />;
}
