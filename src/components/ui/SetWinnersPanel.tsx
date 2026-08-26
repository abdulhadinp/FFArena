'use client';

import { useState } from 'react';
import { Trophy, Save, Loader2 } from 'lucide-react';

interface ConfirmedReg {
  id: string;
  team_name: string | null;
  leader: { ff_ign: string };
}

interface Winner {
  position: 1 | 2 | 3;
  team_name: string;
  leader_ign: string;
  prize_amount: number;
}

interface Props {
  tournamentId: string;
  confirmedRegs: ConfirmedReg[];
}

const POSITIONS: { pos: 1 | 2 | 3; label: string; emoji: string; color: string }[] = [
  { pos: 1, label: '1st Place 🥇', emoji: '🥇', color: 'border-yellow-500/30 bg-yellow-500/5' },
  { pos: 2, label: '2nd Place 🥈', emoji: '🥈', color: 'border-gray-400/30 bg-gray-400/5' },
  { pos: 3, label: '3rd Place 🥉', emoji: '🥉', color: 'border-orange-500/30 bg-orange-500/5' },
];

export function SetWinnersPanel({ tournamentId, confirmedRegs }: Props) {
  const [open, setOpen] = useState(false);
  const [winners, setWinners] = useState<Record<number, Winner>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const setWinner = (pos: 1 | 2 | 3, field: keyof Omit<Winner, 'position'>, value: string | number) => {
    setWinners(prev => {
      const existing = prev[pos] ?? { position: pos, team_name: '', leader_ign: '', prize_amount: 0 };
      return { ...prev, [pos]: { ...existing, position: pos, [field]: value } };
    });
  };

  const selectReg = (pos: 1 | 2 | 3, regId: string) => {
    const reg = confirmedRegs.find(r => r.id === regId);
    if (!reg) return;
    setWinners(prev => ({
      ...prev,
      [pos]: {
        position: pos,
        team_name: reg.team_name || reg.leader.ff_ign,
        leader_ign: reg.leader.ff_ign,
        prize_amount: prev[pos]?.prize_amount ?? 0,
      },
    }));
  };

  const save = async () => {
    setError('');
    const rows = Object.values(winners).filter(w => w.team_name && w.leader_ign);
    if (rows.length === 0) { setError('Fill in at least one winner'); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/winners`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winners: rows }),
      });
      if (!res.ok) { const d = await res.json(); setError(d.error); return; }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  };

  return (
    <div className="bg-gray-900 border border-yellow-500/20 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span className="font-semibold text-white text-sm">Set Winners</span>
          <span className="text-xs text-gray-500">— Record tournament results</span>
        </div>
        <span className="text-xs text-yellow-500">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-gray-800 pt-4 space-y-4">
          {POSITIONS.map(({ pos, label, color }) => (
            <div key={pos} className={`border rounded-xl p-4 space-y-3 ${color}`}>
              <p className="text-sm font-bold text-white">{label}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Pick from confirmed</label>
                  <select
                    onChange={e => selectReg(pos, e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                    defaultValue=""
                  >
                    <option value="">Select player/team…</option>
                    {confirmedRegs.map(r => (
                      <option key={r.id} value={r.id}>
                        {r.team_name || r.leader.ff_ign}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Team Name</label>
                  <input
                    type="text"
                    value={winners[pos]?.team_name ?? ''}
                    onChange={e => setWinner(pos, 'team_name', e.target.value)}
                    placeholder="Team name"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Prize (Rs.)</label>
                  <input
                    type="number"
                    min="0"
                    value={winners[pos]?.prize_amount ?? ''}
                    onChange={e => setWinner(pos, 'prize_amount', Number(e.target.value))}
                    placeholder="0"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>
            </div>
          ))}

          {error && <p className="text-sm text-red-400">{error}</p>}
          {saved && <p className="text-sm text-emerald-400">✅ Winners saved successfully!</p>}

          <button
            onClick={save}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-sm rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Winners
          </button>
        </div>
      )}
    </div>
  );
}
