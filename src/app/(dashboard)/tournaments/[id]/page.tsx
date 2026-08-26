import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { StatusBadge, ModeBadge } from '@/components/ui/Badge';
import { CountdownTimer } from '@/components/ui/CountdownTimer';
import { ShareButtons } from '@/components/ui/ShareButtons';
import { formatNPT } from '@/lib/formatNPT';
import { Trophy, Users, MapPin, DollarSign, Calendar, ChevronRight, Lock, Key, Medal, Bell } from 'lucide-react';
import { TournamentSlots } from '@/components/ui/TournamentSlots';
import { CopyRoomInfo } from '@/components/ui/CopyRoomInfo';
import type { TournamentPublic, Registration, RoomInfo, TournamentWinner } from '@/lib/supabase/types';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('tournaments_public').select('title, description, mode, entry_fee, prize_pool').eq('id', id).single();
  if (!data) return { title: 'Tournament — FFArena' };
  const fee = data.entry_fee === 0 ? 'Free Entry' : `Rs. ${data.entry_fee} Entry`;
  return {
    title: `${data.title} — FFArena`,
    description: data.description || `${data.mode.charAt(0).toUpperCase() + data.mode.slice(1)} tournament | ${fee} | Rs. ${data.prize_pool} Prize Pool`,
    openGraph: {
      title: data.title,
      description: data.description || `Join this Free Fire tournament on FFArena!`,
      siteName: 'FFArena',
    },
  };
}

export default async function TournamentDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: tournament, error }, { data: { user } }] = await Promise.all([
    supabase.from('tournaments_public').select('*').eq('id', id).single(),
    supabase.auth.getUser(),
  ]);

  if (error || !tournament) notFound();

  const t = tournament as TournamentPublic;

  // Check if current user has a registration for this tournament
  let myRegistration: Registration | null = null;
  if (user) {
    const { data: reg } = await supabase
      .from('registrations')
      .select('*')
      .eq('tournament_id', id)
      .eq('leader_id', user.id)
      .single();
    myRegistration = reg as Registration;
  }

  // Try to get room info (RPC will return empty if not eligible)
  let roomInfo: RoomInfo | null = null;
  if (myRegistration?.status === 'confirmed' && user) {
    const { data } = await supabase.rpc('get_tournament_room_info', { p_tournament_id: id });
    if (data && data.length > 0) {
      roomInfo = data[0] as RoomInfo;
    }
  }

  // Fetch winners if tournament is completed
  let winners: TournamentWinner[] = [];
  if (t.status === 'completed') {
    const adminClient = createAdminClient();
    const { data: wData } = await adminClient
      .from('tournament_winners')
      .select('*')
      .eq('tournament_id', id)
      .order('position');
    winners = (wData || []) as TournamentWinner[];
  }

  const isOpen = t.status === 'open';
  const isFull = t.slots_filled >= t.max_slots;
  const canRegister = isOpen && !isFull && !myRegistration;
  const slotsLeft = t.max_slots - t.slots_filled;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb + Share */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/dashboard" className="hover:text-gray-300 transition-colors">Dashboard</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-300 truncate">{t.title}</span>
        </nav>
        <ShareButtons title={t.title} tournamentId={t.id} />
      </div>

      {/* Header card */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden mb-6">
        <div className={`h-2 w-full ${
          t.status === 'open' ? 'bg-gradient-to-r from-emerald-500 to-green-400' :
          t.status === 'live' ? 'bg-gradient-to-r from-red-500 to-orange-400' :
          t.status === 'upcoming' ? 'bg-gradient-to-r from-blue-500 to-blue-400' :
          'bg-gray-700'
        }`} />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-3 mb-4">
            <div className="flex gap-2">
              <StatusBadge status={t.status} />
              <ModeBadge mode={t.mode} />
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">{t.title}</h1>
          {t.description && <p className="text-gray-400 text-sm leading-relaxed mb-6">{t.description}</p>}

          {/* Stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 rounded-xl p-4">
              <DollarSign className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-xs text-gray-500 mb-1">Entry Fee</p>
              <p className="font-bold text-emerald-400 text-lg">
                {t.entry_fee === 0 ? 'Free' : `Rs. ${t.entry_fee}`}
              </p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <Trophy className="w-5 h-5 text-yellow-400 mb-2" />
              <p className="text-xs text-gray-500 mb-1">Prize Pool</p>
              <p className="font-bold text-yellow-400 text-lg">Rs. {t.prize_pool.toLocaleString()}</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <Users className="w-5 h-5 text-blue-400 mb-2" />
              <p className="text-xs text-gray-500 mb-1">Slots</p>
              <p className="font-bold text-white text-lg">{t.slots_filled} / {t.max_slots}</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <MapPin className="w-5 h-5 text-purple-400 mb-2" />
              <p className="text-xs text-gray-500 mb-1">Map</p>
              <p className="font-bold text-white text-lg">{t.map}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Announcement banner */}
          {t.announcement && (
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-5 flex gap-4 items-start">
              <div className="bg-blue-500/20 p-2 rounded-xl mt-0.5">
                <Bell className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold text-blue-400 mb-1">Announcement</h3>
                <p className="text-sm text-blue-100/80 leading-relaxed">{t.announcement}</p>
              </div>
            </div>
          )}

          {/* Prize breakdown */}
          {t.prize_breakdown && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="font-bold text-white mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Prize Breakdown
              </h2>
              <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                {t.prize_breakdown}
              </pre>
            </div>
          )}

          {/* Rules */}
          {t.rules && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="font-bold text-white mb-4">Tournament Rules</h2>
              <pre className="text-sm text-gray-400 whitespace-pre-wrap font-sans leading-relaxed">
                {t.rules}
              </pre>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Schedule */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-white font-bold mb-4">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Schedule
            </div>
            <p className="text-sm text-gray-400 mb-3">
              {formatNPT(t.start_time, "EEEE, MMMM d 'at' h:mm a")}
            </p>
            {(t.status === 'upcoming' || t.status === 'open') && (
              <div>
                <p className="text-xs text-gray-600 mb-1.5">Starts in</p>
                <CountdownTimer targetDate={t.start_time} />
              </div>
            )}
          </div>

          {/* Slots (Realtime) */}
          <TournamentSlots 
            tournamentId={t.id} 
            initialFilled={t.slots_filled} 
            maxSlots={t.max_slots} 
          />

          {/* Room info (only for confirmed participants) */}
          {myRegistration?.status === 'confirmed' && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold mb-3">
                <Key className="w-5 h-5" />
                Room Credentials
              </div>
              {roomInfo?.room_id ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Room ID</p>
                    <p className="font-mono font-bold text-white text-lg">{roomInfo.room_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Password</p>
                    <p className="font-mono font-bold text-emerald-400 text-lg">{roomInfo.room_password}</p>
                  </div>
                  <CopyRoomInfo roomId={roomInfo.room_id} roomPass={roomInfo.room_password || ''} />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Lock className="w-4 h-4" />
                  Room details will be revealed before the match starts
                </div>
              )}
            </div>
          )}

          {/* Registration CTA / status */}
          {myRegistration ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <p className="text-sm font-semibold text-gray-300 mb-1">Your Registration</p>
              <div className={`text-sm rounded-lg px-3 py-2 ${
                myRegistration.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                myRegistration.status === 'pending_payment' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}>
                {myRegistration.status === 'confirmed' && '✅ Confirmed — You are in!'}
                {myRegistration.status === 'pending_payment' && '⏳ Pending payment confirmation'}
                {myRegistration.status === 'rejected' && '❌ Registration rejected'}
                {myRegistration.status === 'cancelled' && '🚫 Registration cancelled'}
              </div>
            </div>
          ) : canRegister ? (
            <Link
              href={`/tournaments/${t.id}/register`}
              className="block w-full px-6 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl text-center transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:-translate-y-0.5"
            >
              Register Now
            </Link>
          ) : (
            <div className="bg-gray-800 rounded-xl px-6 py-4 text-center text-sm text-gray-400">
              {isFull ? 'Tournament is full' : 
               t.status === 'completed' ? 'Tournament completed' :
               t.status === 'cancelled' ? 'Tournament cancelled' :
               t.status === 'upcoming' ? 'Registration not open yet' :
               'Registration closed'}
            </div>
          )}
        </div>
      </div>

      {/* Winners Podium — shown when tournament is completed */}
      {winners.length > 0 && (
        <div className="mt-6 bg-gray-900 border border-yellow-500/20 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-white font-bold mb-6">
            <Medal className="w-5 h-5 text-yellow-400" />
            Tournament Results
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            {winners.map(w => {
              const medals = ['🥇', '🥈', '🥉'];
              const colors = [
                'border-yellow-500/30 bg-yellow-500/5',
                'border-gray-400/30 bg-gray-400/5',
                'border-orange-500/30 bg-orange-500/5',
              ];
              const textColors = ['text-yellow-400', 'text-gray-300', 'text-orange-400'];
              return (
                <div key={w.id} className={`flex-1 border rounded-xl p-4 text-center ${colors[w.position - 1]}`}>
                  <p className="text-3xl mb-2">{medals[w.position - 1]}</p>
                  <p className={`font-black text-lg ${textColors[w.position - 1]}`}>{w.team_name}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{w.leader_ign}</p>
                  {w.prize_amount > 0 && (
                    <p className={`text-sm font-bold mt-2 ${textColors[w.position - 1]}`}>
                      Rs. {w.prize_amount.toLocaleString()}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
