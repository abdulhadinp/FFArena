'use client';

import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function TournamentSlots({ 
  tournamentId, 
  initialFilled, 
  maxSlots 
}: { 
  tournamentId: string, 
  initialFilled: number, 
  maxSlots: number 
}) {
  const [filled, setFilled] = useState(initialFilled);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tournaments',
          filter: `id=eq.${tournamentId}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new.slots_filled === 'number') {
            setFilled(payload.new.slots_filled);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tournamentId]);

  const slotsLeft = maxSlots - filled;
  const isFull = slotsLeft <= 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-white font-bold text-sm flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-400" /> Slots
          {filled !== initialFilled && <span className="flex h-2 w-2 relative ml-1"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span></span>}
        </span>
        <span className="text-sm text-gray-400">{filled}/{maxSlots}</span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full mb-2">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-1000 ease-out"
          style={{ width: `${Math.min(100, (filled / maxSlots) * 100)}%` }}
        />
      </div>
      <p className="text-xs text-gray-500">
        {isFull ? 'Tournament is full' : `${slotsLeft} slot${slotsLeft !== 1 ? 's' : ''} remaining`}
      </p>
    </div>
  );
}
