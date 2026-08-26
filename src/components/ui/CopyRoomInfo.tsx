'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export function CopyRoomInfo({ roomId, roomPass }: { roomId: string, roomPass: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Room ID: ${roomId}\nPassword: ${roomPass}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-medium text-sm rounded-xl transition-colors"
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      {copied ? 'Copied!' : 'Copy Info'}
    </button>
  );
}
