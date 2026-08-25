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

// PATCH /api/admin/registrations/[id]/status
export async function PATCH(request: Request, { params }: Props) {
  const user = await verifyAdmin();
  if (!user) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await params;
  const { status } = await request.json();

  const validStatuses = ['pending_payment', 'confirmed', 'rejected', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const adminClient = createAdminClient();

  // Get registration to find tournament id for slot management
  const { data: reg } = await adminClient
    .from('registrations')
    .select('tournament_id, status')
    .eq('id', id)
    .single();

  if (!reg) return NextResponse.json({ error: 'Registration not found' }, { status: 404 });

  const { data, error } = await adminClient
    .from('registrations')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Adjust slot count if status changed to/from confirmed
  const wasConfirmed = reg.status === 'confirmed';
  const nowConfirmed = status === 'confirmed';
  if (!wasConfirmed && nowConfirmed) {
    // Already counted on registration, do nothing extra
  } else if (wasConfirmed && !nowConfirmed && (status === 'rejected' || status === 'cancelled')) {
    await adminClient.rpc('decrement_slots_filled', { p_tournament_id: reg.tournament_id });
  }

  return NextResponse.json({ registration: data });
}
