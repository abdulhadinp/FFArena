import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

interface Props {
  params: Promise<{ id: string }>;
}

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const adminClient = createAdminClient();
  const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return null;
  return user;
}

// PATCH /api/admin/tournaments/[id]/room
// Set room credentials and visibility
export async function PATCH(request: Request, { params }: Props) {
  const user = await verifyAdmin();
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await params;
  const body = await request.json();
  const { room_id, room_password, room_visible_at } = body;

  const updateData: Record<string, string | null> = {};
  if (room_id !== undefined) updateData.room_id = room_id || null;
  if (room_password !== undefined) updateData.room_password = room_password || null;
  if (room_visible_at !== undefined) updateData.room_visible_at = room_visible_at || null;

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
  }

  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from('tournaments')
    .update(updateData)
    .eq('id', id)
    .select('id, room_id, room_password, room_visible_at')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tournament: data });
}
