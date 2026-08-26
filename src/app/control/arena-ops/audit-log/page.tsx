import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatNPT } from '@/lib/formatNPT';
import { ClipboardList } from 'lucide-react';
import type { AdminAuditLog } from '@/lib/supabase/types';

export const metadata: Metadata = { title: 'Audit Log — Admin' };

const ACTION_LABELS: Record<string, string> = {
  confirm_registration: '✅ Confirmed registration',
  reject_registration:  '❌ Rejected registration',
  revoke_registration:  '↩️ Revoked confirmation',
  set_winners:          '🏆 Set tournament winners',
  update_settings:      '⚙️ Updated platform settings',
  create_tournament:    '🎮 Created tournament',
  update_tournament:    '✏️ Updated tournament',
};

export default async function AuditLogPage() {
  const adminClient = createAdminClient();
  const { data: logs } = await adminClient
    .from('admin_audit_log')
    .select('*, admin:profiles!admin_id(username, ff_ign)')
    .order('created_at', { ascending: false })
    .limit(200);

  const entries = (logs || []) as AdminAuditLog[];

  return (
    <div className="p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
          <ClipboardList className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">Audit Log</h1>
          <p className="text-gray-500 text-sm">All admin actions, most recent first</p>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl py-16 text-center">
          <ClipboardList className="w-10 h-10 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500">No actions recorded yet.</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="divide-y divide-gray-800/50">
            {entries.map((log, i) => (
              <div key={log.id} className="px-5 py-4 hover:bg-gray-800/30 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium">
                      {ACTION_LABELS[log.action] ?? log.action}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                      {log.admin && (
                        <span className="text-xs text-gray-500">
                          by <span className="text-gray-400 font-medium">
                            {(log.admin as { username?: string; ff_ign?: string }).username ?? 'Admin'}
                          </span>
                        </span>
                      )}
                      {log.target_table && (
                        <span className="text-xs text-gray-600 font-mono">{log.target_table}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-gray-600 shrink-0">
                    {formatNPT(log.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
