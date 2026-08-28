import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import Link from 'next/link';
import { StatusBadge, ModeBadge } from '@/components/ui/Badge';
import { formatNPT } from '@/lib/formatNPT';
import { Trophy, Calendar, ChevronRight, Users, Clock, XCircle } from 'lucide-react';
import type { Registration, TournamentPublic, TeamMember } from '@/lib/supabase/types';

export const metadata: Metadata = { title: 'My Registrations — FFArena' };

interface RegWithTournament extends Registration {
  tournament: TournamentPublic;
  team_members: TeamMember[];
}

const STATUS_CONFIG = {
  confirmed:       { label: 'Confirmed',       color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: '✅' },
  pending_payment: { label: 'Pending Payment', color: 'text-yellow-400',  bg: 'bg-yellow-500/10 border-yellow-500/20',  icon: '⏳' },
  rejected:        { label: 'Rejected',        color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20',        icon: '❌' },
  cancelled:       { label: 'Cancelled',       color: 'text-gray-500',    bg: 'bg-gray-800/50 border-gray-700',         icon: '🚫' },
} as const;

export default async function MyRegistrationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const adminClient = createAdminClient();
  const { data: registrations } = await adminClient
    .from('registrations')
    .select(`
      *,
      tournament:tournaments_public!tournament_id(*),
      team_members(*)
    `)
    .eq('leader_id', user.id)
    .order('created_at', { ascending: false });

  const regs = (registrations || []) as RegWithTournament[];

  const active   = regs.filter(r => r.status === 'pending_payment' || r.status === 'confirmed');
  const past     = regs.filter(r => r.status === 'rejected' || r.status === 'cancelled');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1.5">My Registrations</h1>
        <p className="text-gray-500 text-sm">{regs.length} registration{regs.length !== 1 ? 's' : ''} total</p>
      </div>

      {regs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl py-20 text-center">
          <Trophy className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <p className="text-white font-bold text-lg mb-2">No registrations yet</p>
          <p className="text-gray-500 text-sm mb-6">Join a tournament to get started!</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-sm rounded-lg transition-colors"
          >
            Browse Tournaments <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {active.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Active</h2>
              <div className="space-y-3">
                {active.map(reg => <RegistrationCard key={reg.id} reg={reg} />)}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Past</h2>
              <div className="space-y-3 opacity-70">
                {past.map(reg => <RegistrationCard key={reg.id} reg={reg} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function RegistrationCard({ reg }: { reg: RegWithTournament }) {
  const t = reg.tournament;
  const cfg = STATUS_CONFIG[reg.status];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white truncate">{t?.title ?? 'Unknown Tournament'}</p>
          <div className="flex items-center gap-2 mt-1">
            {t && <ModeBadge mode={t.mode} />}
            {t && <StatusBadge status={t.status} />}
          </div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color} shrink-0`}>
          {cfg.icon} {cfg.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-4">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {t ? formatNPT(t.start_time) : '—'}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          Registered {new Date(reg.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
        {reg.slot_number && (
          <div className="flex items-center gap-1.5 col-span-2 mt-1">
            <div className="w-5 h-5 bg-emerald-500/10 text-emerald-400 rounded flex items-center justify-center font-bold text-xs shrink-0">
              {reg.slot_number}
            </div>
            <span className="text-gray-300 font-medium">Assigned Room Slot</span>
          </div>
        )}
        {reg.team_name && (
          <div className="flex items-center gap-1.5 col-span-2">
            <Users className="w-3.5 h-3.5" />
            Team: <span className="text-gray-300 font-medium">{reg.team_name}</span>
          </div>
        )}
      </div>

      {reg.team_members && reg.team_members.length > 0 && (
        <div className="bg-gray-800/50 rounded-xl p-3 mb-4">
          <p className="text-xs text-gray-500 mb-2">Teammates</p>
          <div className="flex flex-wrap gap-2">
            {reg.team_members.map(m => (
              <span key={m.id} className="text-xs font-mono text-gray-300 bg-gray-800 px-2 py-1 rounded-lg">
                {m.ign}
              </span>
            ))}
          </div>
        </div>
      )}

      {reg.status === 'rejected' && (
        <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          Your registration was rejected. Contact admin via WhatsApp for details.
        </div>
      )}

      {t && (
        <Link
          href={`/tournaments/${t.id}`}
          className="flex items-center justify-center gap-1.5 w-full py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded-lg border border-gray-700 transition-colors"
        >
          View Tournament <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}
