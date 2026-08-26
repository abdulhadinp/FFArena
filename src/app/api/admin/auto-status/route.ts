import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * POST /api/admin/auto-status
 * Auto-transitions tournament statuses:
 * - open/upcoming → live when start_time has passed
 * No auth check needed since this is admin-only via middleware and admin panel
 */
export async function POST() {
  try {
    const adminClient = createAdminClient();
    const now = new Date().toISOString();

    // Find tournaments that should be 'live' (start_time passed, still open/upcoming)
    const { data: toSetLive } = await adminClient
      .from('tournaments')
      .select('id, title')
      .in('status', ['open', 'upcoming'])
      .lt('start_time', now);

    if (toSetLive && toSetLive.length > 0) {
      const ids = toSetLive.map((t: { id: string }) => t.id);
      await adminClient
        .from('tournaments')
        .update({ status: 'live' })
        .in('id', ids);
    }

    return NextResponse.json({
      updated: toSetLive?.length ?? 0,
      message: `Auto-updated ${toSetLive?.length ?? 0} tournament(s) to live`,
    });
  } catch (err) {
    console.error('Auto-status error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
