'use client';

import { useState, useEffect } from 'react';
import { Key } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function RoomInfoQuickSet({ tournamentId }: { tournamentId: string }) {
  const [roomId, setRoomId] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchRoom = async () => {
      setLoading(true);
      const res = await fetch(`/api/admin/tournaments/${tournamentId}`);
      if (res.ok) {
        const data = await res.json();
        setRoomId(data.tournament.room_id || '');
        setRoomPassword(data.tournament.room_password || '');
      }
      setLoading(false);
    };
    fetchRoom();
  }, [tournamentId]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/room`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: roomId || null,
          room_password: roomPassword || null,
          // Not setting room_visible_at here, it just keeps existing or null
        }),
      });
      if (res.ok) {
        setMessage('Saved successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to save');
      }
    } catch {
      setMessage('Error occurred');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Key className="w-5 h-5 text-emerald-400" />
        <h2 className="font-bold text-white">Quick Set Room Info</h2>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <Input label="Room ID" value={roomId} onChange={e => setRoomId(e.target.value)} placeholder="e.g. 1234567" />
        </div>
        <div className="flex-1 w-full">
          <Input label="Password" value={roomPassword} onChange={e => setRoomPassword(e.target.value)} placeholder="e.g. 123" />
        </div>
        <Button onClick={handleSave} loading={saving} className="w-full sm:w-auto">
          Save Room
        </Button>
      </div>
      {message && <p className="text-emerald-400 text-sm mt-3">{message}</p>}
    </div>
  );
}
