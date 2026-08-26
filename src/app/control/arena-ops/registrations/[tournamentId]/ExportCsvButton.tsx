'use client';

import { Download } from 'lucide-react';
import type { Registration, Profile, TeamMember } from '@/lib/supabase/types';

interface RegistrationWithDetails extends Registration {
  leader: Profile;
  team_members: TeamMember[];
}

export function ExportCsvButton({ registrations, title }: { registrations: RegistrationWithDetails[], title: string }) {
  const handleExport = () => {
    const headers = ['Registration ID', 'Team Name', 'Leader IGN', 'Leader UID', 'Leader WhatsApp', 'Status', 'Admin Note'];
    const rows = registrations.map(reg => {
      return [
        reg.id,
        reg.team_name || 'Solo',
        reg.leader?.ff_ign || '',
        reg.leader?.ff_uid || '',
        reg.leader?.phone_number || '',
        reg.status,
        reg.admin_note || ''
      ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}_registrations.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-sm rounded-lg border border-blue-500/20 transition-colors"
      title="Export as CSV"
    >
      <Download className="w-4 h-4" />
      Export CSV
    </button>
  );
}
