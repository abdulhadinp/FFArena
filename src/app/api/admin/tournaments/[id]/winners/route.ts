import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

// GET all winners for a tournament
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from('tournament_winners')
    .select('*')
    .eq('tournament_id', id)
    .order('position');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ winners: data });
}

// POST to set winners (admin only)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const adminClient = createAdminClient();
    const { data: profile } = await adminClient
      .from('profiles').select('role').eq('id', user.id).single();
    if (!profile || profile.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { winners } = body as {
      winners: Array<{ position: 1|2|3; team_name: string; leader_ign: string; prize_amount: number }>;
    };

    if (!winners || winners.length === 0) {
      return NextResponse.json({ error: 'winners array is required' }, { status: 400 });
    }

    // Upsert winners (replace if exists)
    const rows = winners.map(w => ({ ...w, tournament_id: id }));
    const { error } = await adminClient
      .from('tournament_winners')
      .upsert(rows, { onConflict: 'tournament_id,position' });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Audit log
    await adminClient.from('admin_audit_log').insert({
      admin_id: user.id,
      action: 'set_winners',
      target_table: 'tournament_winners',
      target_id: id,
      details: { positions: winners.map(w => w.position) },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
