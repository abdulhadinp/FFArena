'use client';

import { useState } from 'react';
import { RefreshCw, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function AutoStatusButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const run = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/admin/auto-status', { method: 'POST' });
      const data = await res.json();
      setResult(data.message ?? 'Done');
      router.refresh();
    } catch {
      setResult('Error — try again');
    } finally {
      setLoading(false);
      setTimeout(() => setResult(null), 4000);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {result && (
        <span className="text-xs text-emerald-400 flex items-center gap-1">
          <CheckCircle className="w-3.5 h-3.5" /> {result}
        </span>
      )}
      <button
        onClick={run}
        disabled={loading}
        title="Auto-update tournament statuses based on start time"
        className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs font-medium rounded-lg border border-gray-700 transition-colors disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        Auto-Update Status
      </button>
    </div>
  );
}
