import { createClient } from '@supabase/supabase-js';

/**
 * Admin Supabase client that bypasses RLS using the service role key.
 * NEVER import this in client components or pages — only in:
 *  - Next.js Route Handlers (app/api/*)
 *  - Server Actions
 *  - Server Components that need admin-level data access
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables'
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      fetch: (fetchUrl, options) => fetch(fetchUrl, { ...options, cache: 'no-store' }),
    },
  });
}
