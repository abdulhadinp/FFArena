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

  const { data: reg } = await adminClient
    .from('registrations')
    .select('tournament_id, status')
    .eq('id', id)
    .single();

  if (!reg) return NextResponse.json({ error: 'Registration not found' }, { status: 404 });

  const updateData: any = { status };
  if (status === 'rejected' || status === 'cancelled') {
    updateData.slot_number = null;
  }

  const { data, error } = await adminClient
    .from('registrations')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const wasConfirmed = reg.status === 'confirmed';
  const nowConfirmed = status === 'confirmed';
  if (wasConfirmed && !nowConfirmed && (status === 'rejected' || status === 'cancelled')) {
    await adminClient.rpc('decrement_slots_filled', { p_tournament_id: reg.tournament_id });
  }

  // Audit log
  const actionMap: Record<string, string> = {
    confirmed: wasConfirmed ? 'revoke_registration' : 'confirm_registration',
    rejected: 'reject_registration',
    cancelled: 'reject_registration',
  };
  await adminClient.from('admin_audit_log').insert({
    admin_id: user.id,
    action: actionMap[status] ?? `set_registration_${status}`,
    target_table: 'registrations',
    target_id: id,
    details: { old_status: reg.status, new_status: status },
  });

  return NextResponse.json({ registration: data });
}
