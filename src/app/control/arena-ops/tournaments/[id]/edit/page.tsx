'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/EmptyState';
import { ChevronRight, Key, Eye, EyeOff, Trash2, ArrowLeft } from 'lucide-react';
import type { Tournament } from '@/lib/supabase/types';

interface Props {
  params: Promise<{ id: string }>;
}

const MODE_OPTIONS = [
  { value: 'solo', label: 'Solo' },
  { value: 'duo', label: 'Duo' },
  { value: 'squad', label: 'Squad' },
];

const STATUS_OPTIONS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'open', label: 'Open for Registration' },
  { value: 'live', label: 'Live' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const MAP_OPTIONS = [
  { value: 'Bermuda', label: 'Bermuda' },
  { value: 'Kalahari', label: 'Kalahari' },
  { value: 'Purgatory', label: 'Purgatory' },
  { value: 'Alpine', label: 'Alpine' },
  { value: 'Nexterra', label: 'Nexterra' },
];

export default function EditTournamentPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Room credentials state
  const [roomId, setRoomId] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [roomVisibleAt, setRoomVisibleAt] = useState('');
  const [showRoomPass, setShowRoomPass] = useState(false);
  const [savingRoom, setSavingRoom] = useState(false);
  const [roomSuccess, setRoomSuccess] = useState('');

  useEffect(() => {
    const load = async () => {
      const res = await fetch(`/api/admin/tournaments/${id}`);
      if (res.ok) {
        const data = await res.json();
        const t = data.tournament as Tournament;
        setTournament(t);
        setRoomId(t.room_id || '');
        setRoomPassword(t.room_password || '');
        setRoomVisibleAt(
          t.room_visible_at ? new Date(t.room_visible_at).toISOString().slice(0, 16) : ''
        );
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tournaments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: tournament?.title,
          description: tournament?.description,
          mode: tournament?.mode,
          map: tournament?.map,
          entry_fee: tournament?.entry_fee,
          prize_pool: tournament?.prize_pool,
          prize_breakdown: tournament?.prize_breakdown,
          rules: tournament?.rules,
          max_slots: tournament?.max_slots,
          status: tournament?.status,
          start_time: tournament?.start_time,
          banner_url: tournament?.banner_url,
          announcement: tournament?.announcement,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSuccess('Tournament updated!');
      setTimeout(() => setSuccess(''), 3000);
    } catch { setError('Network error'); }
    finally { setSaving(false); }
  };

  const handleSaveRoom = async () => {
    setSavingRoom(true);
    setRoomSuccess('');
    try {
      const res = await fetch(`/api/admin/tournaments/${id}/room`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: roomId || null,
          room_password: roomPassword || null,
          room_visible_at: roomVisibleAt ? new Date(roomVisibleAt).toISOString() : null,
        }),
      });
      if (res.ok) {
        setRoomSuccess('Room credentials saved!');
        setTimeout(() => setRoomSuccess(''), 3000);
      }
    } catch { /* ignore */ }
    finally { setSavingRoom(false); }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this tournament? This action sets it to cancelled status.')) return;
    setCancelling(true);
    try {
      await fetch(`/api/admin/tournaments/${id}`, { method: 'DELETE' });
      router.push('/control/arena-ops/tournaments');
    } catch { /* ignore */ }
    finally { setCancelling(false); }
  };

  if (loading || !tournament) {
    return <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>;
  }

  const set = (field: keyof Tournament, value: string | number) =>
    setTournament(prev => prev ? { ...prev, [field]: value } : prev);

  return (
    <div className="p-6 sm:p-8 max-w-2xl mx-auto">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/control/arena-ops/tournaments" className="hover:text-gray-300 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Tournaments
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-300 truncate">{tournament.title}</span>
      </nav>

      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">Edit Tournament</h1>
          <p className="text-gray-500 text-sm mt-1">{tournament.title}</p>
        </div>
        <Link
          href={`/control/arena-ops/registrations/${id}`}
          className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg border border-gray-700 transition-colors"
        >
          View Registrations
        </Link>
      </div>

      <form onSubmit={handleSave} className="space-y-5 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Basic Info</h2>
          <Input label="Title" value={tournament.title} onChange={e => set('title', e.target.value)} required />
          <Textarea label="Description" value={tournament.description || ''} onChange={e => set('description', e.target.value)} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Mode" value={tournament.mode} onChange={e => set('mode', e.target.value)} options={MODE_OPTIONS} />
            <Select label="Map" value={tournament.map} onChange={e => set('map', e.target.value)} options={MAP_OPTIONS} />
          </div>
          <Input label="Banner Image URL" value={tournament.banner_url || ''} onChange={e => set('banner_url', e.target.value)} placeholder="https://example.com/banner.jpg (optional)" />
          <Textarea label="Announcement" value={tournament.announcement || ''} onChange={e => set('announcement', e.target.value)} placeholder="Important update for participants (optional)..." />
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Schedule & Status</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Max Slots" type="number" min="2" value={tournament.max_slots} onChange={e => set('max_slots', Number(e.target.value))} />
            <Select label="Status" value={tournament.status} onChange={e => set('status', e.target.value)} options={STATUS_OPTIONS} />
          </div>
          <Input
            label="Start Time"
            type="datetime-local"
            value={tournament.start_time ? tournament.start_time.slice(0, 16) : ''}
            onChange={e => set('start_time', e.target.value)}
          />
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Prizes</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Entry Fee (Rs.)" type="number" min="0" value={tournament.entry_fee} onChange={e => set('entry_fee', Number(e.target.value))} />
            <Input label="Prize Pool (Rs.)" type="number" min="0" value={tournament.prize_pool} onChange={e => set('prize_pool', Number(e.target.value))} />
          </div>
          <Textarea label="Prize Breakdown" value={tournament.prize_breakdown || ''} onChange={e => set('prize_breakdown', e.target.value)} />
          <Textarea label="Rules" value={tournament.rules || ''} onChange={e => set('rules', e.target.value)} className="min-h-[120px]" />
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">{error}</div>}
        {success && <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-emerald-400">✅ {success}</div>}

        <Button type="submit" size="lg" loading={saving}>Save Changes</Button>
      </form>

      {/* Room Credentials */}
      <div className="bg-gray-900 border border-emerald-500/20 rounded-2xl p-6 space-y-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
            <Key className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h2 className="font-bold text-white">Room Credentials</h2>
            <p className="text-xs text-gray-500">Only visible to confirmed participants after reveal time</p>
          </div>
        </div>

        <Input label="Room ID" value={roomId} onChange={e => setRoomId(e.target.value)} placeholder="Enter room ID" />

        <div className="relative">
          <Input
            label="Room Password"
            type={showRoomPass ? 'text' : 'password'}
            value={roomPassword}
            onChange={e => setRoomPassword(e.target.value)}
            placeholder="Enter room password"
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowRoomPass(!showRoomPass)}
            className="absolute right-3 bottom-2.5 text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showRoomPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <Input
          label="Reveal time (room becomes visible at)"
          type="datetime-local"
          value={roomVisibleAt}
          onChange={e => setRoomVisibleAt(e.target.value)}
          hint="Leave empty to keep hidden indefinitely"
        />

        {roomSuccess && <p className="text-sm text-emerald-400">✅ {roomSuccess}</p>}

        <Button variant="outline" onClick={handleSaveRoom} loading={savingRoom}>
          Save Room Credentials
        </Button>
      </div>

      {/* Danger zone */}
      <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
        <h2 className="font-bold text-white mb-1">Danger Zone</h2>
        <p className="text-sm text-gray-500 mb-4">This will set the tournament status to cancelled.</p>
        <Button variant="danger" size="sm" loading={cancelling} onClick={handleCancel}>
          <Trash2 className="w-4 h-4" />
          Cancel Tournament
        </Button>
      </div>
    </div>
  );
}
