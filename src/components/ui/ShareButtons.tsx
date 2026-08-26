'use client';

import { useState } from 'react';
import { Share2, MessageCircle, Check, Copy } from 'lucide-react';

interface Props {
  title: string;
  tournamentId: string;
}

export function ShareButtons({ title, tournamentId }: Props) {
  const [copied, setCopied] = useState(false);

  const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/tournaments/${tournamentId}`;
  const message = `🎮 Join me in *${title}* on FFArena!\n\nRegister now: ${url}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 flex items-center gap-1.5">
        <Share2 className="w-3.5 h-3.5" /> Share:
      </span>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 text-xs font-medium rounded-lg border border-green-500/20 transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        WhatsApp
      </a>
      <button
        onClick={copyLink}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs font-medium rounded-lg border border-gray-700 transition-colors"
      >
        {copied ? (
          <><Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!</>
        ) : (
          <><Copy className="w-3.5 h-3.5" /> Copy Link</>
        )}
      </button>
    </div>
  );
}
