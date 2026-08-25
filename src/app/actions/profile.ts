'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export async function updateProfile(formData: {
  username: string;
  ff_ign: string;
  ff_uid: string;
  phone_number: string | null;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Unauthorized' };
  }

  // Use the admin client to bypass RLS, avoiding any infinite recursion
  // in the database policies on the profiles table.
  const adminClient = createAdminClient();
  
  const { error } = await adminClient
    .from('profiles')
    .update({
      username: formData.username,
      ff_ign: formData.ff_ign,
      ff_uid: formData.ff_uid,
      phone_number: formData.phone_number,
    })
    .eq('id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/account');
  revalidatePath('/dashboard');
  
  return { success: true };
}
