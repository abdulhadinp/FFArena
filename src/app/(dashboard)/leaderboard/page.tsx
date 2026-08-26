import { createClient } from '@/lib/supabase/server';
import { Trophy, Medal, Search, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export const revalidate = 60; // Cache leaderboard for 60 seconds

export const metadata = {
  title: 'Leaderboard',
  description: 'Top Free Fire players in FFArena by total prize money won.',
};

export default async function LeaderboardPage() {
  const supabase = await createClient();

  // Aggregate winners by leader_ign
  const { data: winners, error } = await supabase
    .from('tournament_winners')
    .select('leader_ign, prize_amount, position');

  if (error) {
    return <div className="text-red-400 p-8 text-center bg-gray-900 rounded-xl">Failed to load leaderboard</div>;
  }

  // Group and calculate stats
  const playerStats = winners.reduce((acc: Record<string, { prize: number; wins: number; podiums: number }>, curr) => {
    const ign = curr.leader_ign.trim();
    if (!acc[ign]) acc[ign] = { prize: 0, wins: 0, podiums: 0 };
    acc[ign].prize += curr.prize_amount;
    acc[ign].podiums += 1;
    if (curr.position === 1) acc[ign].wins += 1;
    return acc;
  }, {});

  const leaderboard = Object.entries(playerStats)
    .map(([ign, stats]) => ({ ign, ...stats }))
    .sort((a, b) => b.prize - a.prize || b.wins - a.wins); // Sort by prize, then by wins

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">FFArena Leaderboard</h1>
        <p className="text-gray-400 text-sm">Top players ranked by total prize pool won across all tournaments.</p>
      </div>

      {leaderboard.length === 0 ? (
        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-12 text-center">
          <Trophy className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h2 className="text-gray-400 font-medium">No champions yet</h2>
          <p className="text-gray-500 text-sm mt-1">Check back after the first tournament completes!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 3 Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* 2nd Place */}
            {top3[1] && (
              <div className="bg-gradient-to-b from-gray-800/80 to-gray-900 border border-gray-800/80 rounded-2xl p-6 text-center relative overflow-hidden md:translate-y-4 md:order-1 order-2">
                <div className="absolute top-0 inset-x-0 h-1 bg-gray-400" />
                <Medal className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white truncate"><Link href={`/player/${top3[1].ign}`} className="hover:text-gray-300">{top3[1].ign}</Link></h3>
                <p className="text-gray-400 text-sm mt-1">2nd Place Overall</p>
                <div className="mt-4 pt-4 border-t border-gray-700/50 text-xl font-bold text-emerald-400">
                  Rs. {top3[1].prize.toLocaleString()}
                </div>
              </div>
            )}
            
            {/* 1st Place */}
            {top3[0] && (
              <div className="bg-gradient-to-b from-yellow-500/20 to-gray-900 border border-yellow-500/30 rounded-2xl p-6 text-center relative overflow-hidden md:order-2 order-1 shadow-lg shadow-yellow-500/10">
                <div className="absolute top-0 inset-x-0 h-1 bg-yellow-500" />
                <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-3 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
                <h3 className="text-xl font-bold text-white truncate"><Link href={`/player/${top3[0].ign}`} className="hover:text-yellow-400">{top3[0].ign}</Link></h3>
                <p className="text-yellow-500/80 text-sm mt-1">1st Place Overall</p>
                <div className="mt-4 pt-4 border-t border-yellow-500/20 text-2xl font-bold text-emerald-400">
                  Rs. {top3[0].prize.toLocaleString()}
                </div>
                <div className="mt-2 text-xs text-yellow-500/60 font-medium">
                  {top3[0].wins} {top3[0].wins === 1 ? 'Win' : 'Wins'} • {top3[0].podiums} Podiums
                </div>
              </div>
            )}
            
            {/* 3rd Place */}
            {top3[2] && (
              <div className="bg-gradient-to-b from-orange-900/40 to-gray-900 border border-orange-900/50 rounded-2xl p-6 text-center relative overflow-hidden md:translate-y-8 md:order-3 order-3">
                <div className="absolute top-0 inset-x-0 h-1 bg-orange-700" />
                <Medal className="w-10 h-10 text-orange-700 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white truncate"><Link href={`/player/${top3[2].ign}`} className="hover:text-orange-600">{top3[2].ign}</Link></h3>
                <p className="text-orange-700/80 text-sm mt-1">3rd Place Overall</p>
                <div className="mt-4 pt-4 border-t border-orange-900/30 text-xl font-bold text-emerald-400">
                  Rs. {top3[2].prize.toLocaleString()}
                </div>
              </div>
            )}
          </div>

          {/* The Rest of the Leaderboard */}
          {rest.length > 0 && (
            <div className="bg-gray-900/50 border border-gray-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                  <thead className="text-xs text-gray-500 bg-gray-900/80 uppercase border-b border-gray-800">
                    <tr>
                      <th scope="col" className="px-6 py-4 font-medium">Rank</th>
                      <th scope="col" className="px-6 py-4 font-medium">Player IGN</th>
                      <th scope="col" className="px-6 py-4 font-medium">Wins</th>
                      <th scope="col" className="px-6 py-4 font-medium text-right">Total Earnings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {rest.map((player, idx) => (
                      <tr key={player.ign} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 font-mono">
                          #{idx + 4}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link href={`/player/${player.ign}`} className="text-white hover:text-emerald-400 font-medium transition-colors">
                            {player.ign}
                          </Link>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {player.wins > 0 ? (
                            <span className="inline-flex items-center gap-1 text-yellow-500/80">
                              <Trophy className="w-3 h-3" /> {player.wins}
                            </span>
                          ) : (
                            <span className="text-gray-600">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-emerald-400/80">
                          Rs. {player.prize.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
