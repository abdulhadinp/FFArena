import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: Promise<{ tournamentId: string }>;
}

export async function GET(_request: Request, { params }: Props) {
  try {
    const { tournamentId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Call the security-definer RPC — it checks RLS internally
    const { data, error } = await supabase.rpc('get_tournament_room_info', {
      p_tournament_id: tournamentId,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ room_id: null, room_password: null });
    }

    return NextResponse.json(data[0]);
  } catch (err) {
    console.error('Room info error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
