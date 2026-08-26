import { createClient } from '@/lib/supabase/server';
import { Trophy, Medal, Star, Calendar } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatNPT } from '@/lib/formatNPT';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ ign: string }> }) {
  const { ign } = await params;
  const decodedIgn = decodeURIComponent(ign);
  return {
    title: `${decodedIgn}'s Profile`,
    description: `View ${decodedIgn}'s tournament history and achievements on FFArena.`,
  };
}

export default async function PlayerProfilePage({ params }: { params: Promise<{ ign: string }> }) {
  const { ign } = await params;
  const decodedIgn = decodeURIComponent(ign);
  const supabase = await createClient();

  // Fetch all wins for this player
  const { data: wins } = await supabase
    .from('tournament_winners')
    .select(`
      position, prize_amount, created_at,
      tournament:tournaments(id, title, mode, start_time)
    `)
    .ilike('leader_ign', decodedIgn)
    .order('created_at', { ascending: false });

  if (!wins || wins.length === 0) {
    // If they have no wins, we could theoretically still search their registrations to see if they played,
    // but for now, we'll just say no profile found or no wins found.
    return (
      <div className="max-w-3xl mx-auto text-center py-20">
        <UserIcon className="w-16 h-16 text-gray-700 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">{decodedIgn}</h1>
        <p className="text-gray-400">This player hasn't reached the podium in any tournaments yet.</p>
        <Link href="/leaderboard" className="text-emerald-400 hover:text-emerald-300 mt-6 inline-block text-sm font-medium">
          ← Back to Leaderboard
        </Link>
      </div>
    );
  }

  // Calculate stats
  const totalPrize = wins.reduce((sum, w) => sum + w.prize_amount, 0);
  const firstPlaces = wins.filter(w => w.position === 1).length;
  const podiums = wins.length;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <Link href="/leaderboard" className="text-gray-400 hover:text-white text-sm font-medium inline-flex items-center gap-2">
        ← Back to Leaderboard
      </Link>

      <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
          <div className="w-24 h-24 bg-gray-800 border-2 border-gray-700 rounded-2xl flex items-center justify-center shadow-xl rotate-3">
            <span className="text-4xl font-bold text-emerald-400">
              {decodedIgn.substring(0, 1).toUpperCase()}
            </span>
          </div>
          
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-bold text-white mb-2">{decodedIgn}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <span className="inline-flex items-center gap-1.5 text-yellow-500 font-medium bg-yellow-500/10 px-3 py-1 rounded-full text-sm">
                <Trophy className="w-4 h-4" /> {firstPlaces} Wins
              </span>
              <span className="inline-flex items-center gap-1.5 text-gray-300 font-medium bg-gray-800 px-3 py-1 rounded-full text-sm border border-gray-700">
                <Medal className="w-4 h-4" /> {podiums} Podiums
              </span>
            </div>
          </div>

          <div className="text-center md:text-right bg-gray-950/50 rounded-xl p-4 border border-gray-800/50 min-w-[160px]">
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">Total Earnings</p>
            <p className="text-3xl font-bold text-emerald-400">
              <span className="text-lg text-emerald-500/70 mr-1">Rs.</span>
              {totalPrize.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" />
          Tournament History (Podiums)
        </h2>
        
        <div className="space-y-3">
          {wins.map((win, idx) => {
            // Check if tournament is an array or object due to Supabase return type
            const t = Array.isArray(win.tournament) ? win.tournament[0] : win.tournament;
            if (!t) return null;
            
            return (
              <Link 
                key={idx}
                href={`/tournaments/${t.id}`}
                className="block bg-gray-900/40 hover:bg-gray-800/60 border border-gray-800/80 rounded-xl p-4 transition-colors group"
              >
                <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {win.position === 1 && <Trophy className="w-4 h-4 text-yellow-500" />}
                      {win.position === 2 && <Medal className="w-4 h-4 text-gray-400" />}
                      {win.position === 3 && <Medal className="w-4 h-4 text-orange-700" />}
                      <span className="font-bold text-white group-hover:text-emerald-400 transition-colors">
                        {t.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="capitalize">{t.mode}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-700" />
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatNPT(t.start_time, "MMM d, yyyy")}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-gray-800">
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">Prize Won</span>
                    <span className="font-bold text-emerald-400">Rs. {win.prize_amount.toLocaleString()}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function UserIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
