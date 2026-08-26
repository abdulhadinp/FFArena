'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Save } from 'lucide-react';

export function AdminNoteInput({ registrationId, initialNote }: { registrationId: string, initialNote: string }) {
  const [note, setNote] = useState(initialNote || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (note === initialNote) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/registrations/${registrationId}/note`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_note: note }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2 max-w-[200px]">
      <Input 
        placeholder="Internal note..." 
        value={note} 
        onChange={(e) => setNote(e.target.value)} 
        className="h-8 text-xs bg-gray-900 border-gray-700" 
      />
      {note !== initialNote && !saved && (
        <button 
          onClick={handleSave} 
          disabled={saving} 
          className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors"
          title="Save note"
        >
          <Save className="w-4 h-4" />
        </button>
      )}
      {saved && <span className="text-xs text-emerald-400">Saved</span>}
    </div>
  );
}
