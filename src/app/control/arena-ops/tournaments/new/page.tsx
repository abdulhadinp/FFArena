'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Trophy } from 'lucide-react';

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

export default function NewTournamentPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    description: '',
    mode: 'squad',
    map: 'Bermuda',
    entry_fee: '0',
    prize_pool: '0',
    prize_breakdown: '',
    rules: '',
    max_slots: '12',
    status: 'upcoming',
    start_time: '',
    banner_url: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field: string, value: string) => setForm(p => ({ ...p, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) { setError('Title is required'); return; }
    if (!form.start_time) { setError('Start time is required'); return; }
    if (Number(form.max_slots) < 2) { setError('Max slots must be at least 2'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/tournaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          entry_fee: Number(form.entry_fee),
          prize_pool: Number(form.prize_pool),
          max_slots: Number(form.max_slots),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to create tournament'); return; }
      router.push(`/control/arena-ops/tournaments/${data.tournament.id}/edit`);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-500/30 rounded-xl flex items-center justify-center">
          <Trophy className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">New Tournament</h1>
          <p className="text-gray-500 text-sm">Fill in the details below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Basic Info</h2>
          <Input label="Tournament Title" value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g., Weekend Warriors Cup #5" required />
          <Textarea label="Description" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description of the tournament..." />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Mode" value={form.mode} onChange={e => set('mode', e.target.value)} options={MODE_OPTIONS} />
            <Select label="Map" value={form.map} onChange={e => set('map', e.target.value)} options={MAP_OPTIONS} />
          </div>
          <Input label="Banner Image URL" value={form.banner_url} onChange={e => set('banner_url', e.target.value)} placeholder="https://example.com/banner.jpg (optional)" />
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Slots & Schedule</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Max Slots" type="number" min="2" max="100" value={form.max_slots} onChange={e => set('max_slots', e.target.value)} required />
            <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)} options={STATUS_OPTIONS} />
          </div>
          <Input
            label="Start Time"
            type="datetime-local"
            value={form.start_time}
            onChange={e => set('start_time', e.target.value)}
            required
          />
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Prizes & Fees</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Entry Fee (Rs.)" type="number" min="0" value={form.entry_fee} onChange={e => set('entry_fee', e.target.value)} />
            <Input label="Total Prize Pool (Rs.)" type="number" min="0" value={form.prize_pool} onChange={e => set('prize_pool', e.target.value)} />
          </div>
          <Textarea label="Prize Breakdown" value={form.prize_breakdown} onChange={e => set('prize_breakdown', e.target.value)} placeholder="1st: Rs. 3000&#10;2nd: Rs. 1500&#10;3rd: Rs. 500" />
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Rules</h2>
          <Textarea label="Tournament Rules" value={form.rules} onChange={e => set('rules', e.target.value)} placeholder="1. No hacking or cheating&#10;2. Room password will be shared 10 minutes before the match&#10;..." className="min-h-[150px]" />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400">{error}</div>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" size="lg" loading={loading}>Create Tournament</Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
