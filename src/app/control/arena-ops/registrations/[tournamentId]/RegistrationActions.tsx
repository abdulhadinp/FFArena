'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Check, X } from 'lucide-react';
import type { RegistrationStatus } from '@/lib/supabase/types';
import { useRouter } from 'next/navigation';

interface Props {
  registrationId: string;
  currentStatus: RegistrationStatus;
}

export default function RegistrationActions({ registrationId, currentStatus }: Props) {
  const router = useRouter();
  // Optimistic UI: update displayed status immediately, revert on error
  const [displayStatus, setDisplayStatus] = useState<RegistrationStatus>(currentStatus);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const updateStatus = async (status: RegistrationStatus) => {
    const prev = displayStatus;
    setDisplayStatus(status); // Optimistic update
    setLoading(status);
    setError('');
    try {
      const res = await fetch(`/api/admin/registrations/${registrationId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        setDisplayStatus(prev); // Revert on error
        const d = await res.json();
        setError(d.error || 'Failed to update');
      } else {
        router.refresh();
      }
    } catch {
      setDisplayStatus(prev);
      setError('Network error');
    } finally {
      setLoading(null);
    }
  };

  if (error) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-red-400">{error}</span>
        <button onClick={() => setError('')} className="text-xs text-gray-500 hover:text-gray-300">✕</button>
      </div>
    );
  }

  if (displayStatus === 'confirmed') {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-emerald-400 font-medium">✅ Confirmed</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => updateStatus('rejected')}
          loading={loading === 'rejected'}
          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs"
        >
          Revoke
        </Button>
      </div>
    );
  }

  if (displayStatus === 'rejected') {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-red-400 font-medium">❌ Rejected</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => updateStatus('confirmed')}
          loading={loading === 'confirmed'}
          className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 text-xs"
        >
          Confirm
        </Button>
      </div>
    );
  }

  if (displayStatus === 'pending_payment') {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={() => updateStatus('confirmed')}
          loading={loading === 'confirmed'}
          className="text-xs py-1 px-3"
        >
          <Check className="w-3.5 h-3.5" />
          Confirm
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => updateStatus('rejected')}
          loading={loading === 'rejected'}
          className="text-xs py-1 px-3"
        >
          <X className="w-3.5 h-3.5" />
          Reject
        </Button>
      </div>
    );
  }

  return <span className="text-xs text-gray-600 capitalize">{displayStatus}</span>;
}
