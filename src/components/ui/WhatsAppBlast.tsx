'use client';

import { useState } from 'react';
import { MessageCircle, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface Player {
  name: string;
  ign: string;
  uid: string;
  teamName: string | null;
}

interface Props {
  players: Player[];
  tournamentTitle: string;
  adminWhatsapp?: string;
}

export function WhatsAppBlast({ players, tournamentTitle, adminWhatsapp }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const message = [
    `🎮 *${tournamentTitle} — Confirmed Players*`,
    `Total: ${players.length} players confirmed`,
    '',
    ...players.map((p, i) => `${i + 1}. *${p.ign}* (UID: ${p.uid})${p.teamName ? ` — Team: ${p.teamName}` : ''}`),
    '',
    '_Shared via FFArena Admin_',
  ].join('\n');

  const waUrl = adminWhatsapp
    ? `https://wa.me/${adminWhatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  const copyMessage = async () => {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-green-400" />
          <span className="font-semibold text-white text-sm">WhatsApp Blast</span>
          <span className="text-xs text-gray-500">— Message all {players.length} confirmed players</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-gray-800 pt-4 space-y-3">
          <div className="bg-gray-800 rounded-xl p-4 font-mono text-xs text-gray-300 whitespace-pre-wrap max-h-48 overflow-y-auto">
            {message}
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyMessage}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium rounded-lg transition-colors"
            >
              {copied ? <><Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy Message</>}
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 text-xs font-medium rounded-lg border border-green-500/20 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Open in WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
