import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { RegStatusBadge, ModeBadge } from '@/components/ui/Badge';
import { formatNPT } from '@/lib/formatNPT';
import { ChevronRight, Users } from 'lucide-react';
import type { Registration, TeamMember, Profile, Tournament } from '@/lib/supabase/types';
import RegistrationActions from './RegistrationActions';
import { PrintButton } from './PrintButton';
import { ExportCsvButton } from './ExportCsvButton';
import { RoomInfoQuickSet } from './RoomInfoQuickSet';
import { AdminNoteInput } from './AdminNoteInput';
import { WhatsAppBlast } from '@/components/ui/WhatsAppBlast';
import { SetWinnersPanel } from '@/components/ui/SetWinnersPanel';

interface Props {
  params: Promise<{ tournamentId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tournamentId } = await params;
  const adminClient = createAdminClient();
  const { data } = await adminClient.from('tournaments').select('title').eq('id', tournamentId).single();
  return { title: `Registrations — ${data?.title ?? 'Tournament'}` };
}

interface RegistrationWithDetails extends Registration {
  leader: Profile;
  team_members: TeamMember[];
}

export default async function RegistrationsPage({ params }: Props) {
  const { tournamentId } = await params;
  const adminClient = createAdminClient();

  const [{ data: tournament, error: tErr }, { data: registrations, error: rErr }] = await Promise.all([
    adminClient.from('tournaments').select('*').eq('id', tournamentId).single(),
    adminClient
      .from('registrations')
      .select(`
        *,
        leader:profiles!leader_id(*),
        team_members(*)
      `)
      .eq('tournament_id', tournamentId)
      .order('created_at', { ascending: true }),
  ]);

  if (tErr || !tournament) notFound();

  const t = tournament as Tournament;
  const regs = (registrations || []) as RegistrationWithDetails[];

  const confirmed = regs.filter(r => r.status === 'confirmed');
  const pending = regs.filter(r => r.status === 'pending_payment');

  // Fetch admin settings for WhatsApp number
  const { data: settings } = await adminClient.from('admin_settings').select('whatsapp_number').single();

  // Build confirmed player list for WhatsApp blast
  const confirmedPlayers = confirmed.map(r => ({
    name: r.leader?.username ?? '',
    ign: r.leader?.ff_ign ?? '',
    uid: r.leader?.ff_uid ?? '',
    teamName: r.team_name,
  }));

  // Simplified confirmed regs for SetWinnersPanel
  const confirmedForWinners = confirmed.map(r => ({
    id: r.id,
    team_name: r.team_name,
    leader: { ff_ign: r.leader?.ff_ign ?? '' },
  }));

  return (
    <div className="p-6 sm:p-8">
      {/* Header */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/control/arena-ops/tournaments" className="hover:text-gray-300">Tournaments</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-300 truncate">{t.title}</span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-400">Registrations</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-white">{t.title}</h1>
          <div className="flex items-center gap-2 mt-1.5">
            <ModeBadge mode={t.mode} />
            <span className="text-xs text-gray-500">{regs.length} total · {confirmed.length} confirmed · {pending.length} pending</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/control/arena-ops/tournaments/${tournamentId}/edit`}
            className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg border border-gray-700 transition-colors"
          >
            Edit Tournament
          </Link>
          <ExportCsvButton registrations={regs} title={t.title} />
          <PrintButton />
        </div>
      </div>

      <RoomInfoQuickSet tournamentId={tournamentId} />

      {regs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl py-16 text-center">
          <Users className="w-10 h-10 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500">No registrations yet for this tournament.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* ===== PRINTABLE VERIFICATION ROSTER ===== */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-white">Participant Verification List</h2>
                <p className="text-xs text-gray-500 mt-0.5">Use this to verify players in the custom room lobby — check IGN and UID against in-game profile</p>
              </div>
            </div>

            {/* Desktop table */}
            <div className="overflow-x-auto">
              <table className="w-full print-table">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-900/50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">#</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Slot</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Leader IGN</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Leader UID</th>
                    {t.mode !== 'solo' && (
                      <>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Team Name</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Teammates (IGN / UID)</th>
                      </>
                    )}
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin Note</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {regs.map((reg, idx) => (
                    <tr key={reg.id} className="hover:bg-gray-800/20 transition-colors">
                      <td className="px-5 py-4 text-sm text-gray-500 font-mono">{idx + 1}</td>
                      <td className="px-4 py-4 text-sm font-bold text-emerald-400 font-mono">{reg.slot_number ?? '—'}</td>
                      <td className="px-4 py-4">
                        <p className="font-mono font-semibold text-white text-sm">{reg.leader?.ff_ign ?? '—'}</p>
                        <p className="text-xs text-gray-500">@{reg.leader?.username}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-mono text-emerald-400 text-sm">{reg.leader?.ff_uid ?? '—'}</p>
                      </td>
                      {t.mode !== 'solo' && (
                        <>
                          <td className="px-4 py-4 text-sm text-gray-300 font-medium">
                            {reg.team_name ?? '—'}
                          </td>
                          <td className="px-4 py-4">
                            {(reg.team_members || []).length > 0 ? (
                              <div className="space-y-1.5">
                                {reg.team_members.map(m => (
                                  <div key={m.id} className="flex items-center gap-2 text-xs">
                                    <span className="font-mono text-white">{m.ign}</span>
                                    <span className="text-gray-600">/</span>
                                    <span className="font-mono text-emerald-400">{m.uid}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="text-gray-600 text-xs">No teammates added</span>
                            )}
                          </td>
                        </>
                      )}
                      <td className="px-4 py-4">
                        <RegStatusBadge status={reg.status} />
                      </td>
                      <td className="px-4 py-4">
                        <AdminNoteInput registrationId={reg.id} initialNote={reg.admin_note || ''} />
                      </td>
                      <td className="px-5 py-4 no-print">
                        <RegistrationActions
                          registrationId={reg.id}
                          currentStatus={reg.status}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards (not in print) */}
          <div className="md:hidden no-print space-y-3">
            {regs.map((reg, idx) => (
              <div key={reg.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-gray-600 mb-0.5">#{idx + 1} · Slot {reg.slot_number ?? '—'} · {reg.team_name || 'Solo'}</p>
                    <p className="font-bold text-white">{reg.leader?.ff_ign}</p>
                    <p className="text-xs font-mono text-emerald-400">{reg.leader?.ff_uid}</p>
                  </div>
                  <RegStatusBadge status={reg.status} />
                </div>
                {(reg.team_members || []).length > 0 && (
                  <div className="bg-gray-800/50 rounded-lg p-3 space-y-1.5">
                    <p className="text-xs text-gray-500 mb-2">Teammates</p>
                    {reg.team_members.map(m => (
                      <div key={m.id} className="flex items-center gap-2 text-xs">
                        <span className="font-mono text-white">{m.ign}</span>
                        <span className="text-gray-600">/</span>
                        <span className="font-mono text-emerald-400">{m.uid}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-2">
                  <AdminNoteInput registrationId={reg.id} initialNote={reg.admin_note || ''} />
                </div>
                <RegistrationActions registrationId={reg.id} currentStatus={reg.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin Tools */}
      {confirmed.length > 0 && (
        <div className="mt-8 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Admin Tools</h2>
          <WhatsAppBlast
            players={confirmedPlayers}
            tournamentTitle={t.title}
            adminWhatsapp={settings?.whatsapp_number}
          />
          {(t.status === 'completed' || t.status === 'live') && (
            <SetWinnersPanel
              tournamentId={tournamentId}
              confirmedRegs={confirmedForWinners}
            />
          )}
        </div>
      )}
    </div>
  );
}
