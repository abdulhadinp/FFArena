import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { tournament_id, team_name, payment_reference_note, team_members } = body;

    if (!tournament_id) {
      return NextResponse.json({ error: 'tournament_id is required' }, { status: 400 });
    }

    // Check tournament is open and has slots — use admin client to avoid RLS limits
    const adminClient = createAdminClient();
    const { data: tournament } = await adminClient
      .from('tournaments')
      .select('id, status, max_slots, slots_filled, mode')
      .eq('id', tournament_id)
      .single();

    if (!tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 });
    }

    if (tournament.status !== 'open') {
      return NextResponse.json({ error: 'Tournament is not open for registration' }, { status: 400 });
    }

    if (tournament.slots_filled >= tournament.max_slots) {
      return NextResponse.json({ error: 'Tournament is full' }, { status: 400 });
    }

    // Check no duplicate registration
    const { data: existing } = await adminClient
      .from('registrations')
      .select('id')
      .eq('tournament_id', tournament_id)
      .eq('leader_id', user.id)
      .single();

    if (existing) {
      return NextResponse.json({ error: 'You are already registered for this tournament' }, { status: 409 });
    }

    // Validate team members for duo/squad
    if (tournament.mode !== 'solo') {
      const required = tournament.mode === 'duo' ? 1 : 3;
      if (!team_members || team_members.length < required) {
        return NextResponse.json({ error: `${tournament.mode} requires ${required} teammate(s)` }, { status: 400 });
      }
      const ignPattern = /^[\w\s\-\.]{2,24}$/;
      const uidPattern = /^\d{8,12}$/;
      for (const m of team_members) {
        if (!m.ign?.trim() || !m.uid?.trim()) {
          return NextResponse.json({ error: 'All teammate IGNs and UIDs are required' }, { status: 400 });
        }
        if (!ignPattern.test(m.ign.trim())) {
          return NextResponse.json({ error: `Invalid IGN format: "${m.ign}" — must be 2-24 characters` }, { status: 400 });
        }
        if (!uidPattern.test(m.uid.trim())) {
          return NextResponse.json({ error: `Invalid UID format: "${m.uid}" — must be 8-12 digits` }, { status: 400 });
        }
      }
    }

    // Validate team name length
    if (team_name && team_name.trim().length > 30) {
      return NextResponse.json({ error: 'Team name must be 30 characters or less' }, { status: 400 });
    }

    // Find available slot
    const { data: existingRegs } = await adminClient
      .from('registrations')
      .select('slot_number')
      .eq('tournament_id', tournament_id)
      .not('slot_number', 'is', null);

    const takenSlots = new Set(existingRegs?.map(r => r.slot_number) || []);
    let assignedSlot = null;
    for (let i = 1; i <= tournament.max_slots; i++) {
      if (!takenSlots.has(i)) {
        assignedSlot = i;
        break;
      }
    }

    if (!assignedSlot) {
      return NextResponse.json({ error: 'No slots available' }, { status: 400 });
    }

    // Create registration
    const { data: registration, error: regError } = await adminClient
      .from('registrations')
      .insert({
        tournament_id,
        leader_id: user.id,
        team_name: team_name?.trim() || null,
        payment_reference_note: payment_reference_note?.trim() || null,
        status: 'pending_payment',
        slot_number: assignedSlot,
      })
      .select()
      .single();

    if (regError) {
      console.error('Registration error:', regError);
      return NextResponse.json({ error: 'Failed to create registration' }, { status: 500 });
    }

    // Insert team members if provided
    if (team_members && team_members.length > 0 && tournament.mode !== 'solo') {
      const members = team_members.map((m: { ign: string; uid: string }) => ({
        registration_id: registration.id,
        ign: m.ign.trim(),
        uid: m.uid.trim(),
      }));

      const { error: membersError } = await adminClient
        .from('team_members')
        .insert(members);

      if (membersError) {
        // Roll back registration
        await adminClient.from('registrations').delete().eq('id', registration.id);
        return NextResponse.json({ error: 'Failed to save team members' }, { status: 500 });
      }
    }

    // Increment slot count atomically
    await adminClient.rpc('increment_slots_filled', { p_tournament_id: tournament_id });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error('Registration API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
