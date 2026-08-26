import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') return null;
  return user;
}

// GET /api/admin/tournaments — list all (admin)
export async function GET() {
  const user = await verifyAdmin();
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from('tournaments')
    .select('id, title, mode, status, start_time, max_slots, slots_filled, entry_fee, prize_pool')
    .order('start_time', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tournaments: data });
}

// POST /api/admin/tournaments — create tournament
export async function POST(request: Request) {
  const user = await verifyAdmin();
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json();
  const required = ['title', 'mode', 'max_slots', 'start_time'];
  for (const field of required) {
    if (!body[field]) {
      return NextResponse.json({ error: `${field} is required` }, { status: 400 });
    }
  }

  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from('tournaments')
    .insert({
      title: body.title,
      description: body.description || null,
      mode: body.mode,
      map: body.map || 'Bermuda',
      entry_fee: Number(body.entry_fee) || 0,
      prize_pool: Number(body.prize_pool) || 0,
      prize_breakdown: body.prize_breakdown || null,
      rules: body.rules || null,
      max_slots: Number(body.max_slots),
      status: body.status || 'upcoming',
      start_time: body.start_time,
      banner_url: body.banner_url || null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tournament: data }, { status: 201 });
}
