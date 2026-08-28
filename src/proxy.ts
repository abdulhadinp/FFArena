import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If env vars are missing, skip all auth logic and let the request through.
  // This prevents the entire site from crashing on Vercel if env vars aren't set.
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('[Proxy] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    const { pathname } = request.nextUrl;

    // Protected routes that require authentication
    const authRequiredPaths = ['/dashboard', '/account', '/registrations'];
    const isAuthRequired = authRequiredPaths.some(p => pathname.startsWith(p));

    // Auth pages (redirect away if already logged in)
    const authPages = ['/login', '/signup', '/forgot-password'];
    const isAuthPage = authPages.some(p => pathname.startsWith(p));

    // PERFORMANCE OPTIMIZATION:
    // Only call Supabase auth (which makes a network request) if the page actually needs it.
    // Public pages (home, leaderboard, public tournament view) will bypass this and load instantly.
    if (isAuthRequired || isAuthPage) {
      // Refresh session — IMPORTANT: do not remove
      const { data: { user } } = await supabase.auth.getUser();

      if (isAuthRequired && !user) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirectTo', pathname);
        return NextResponse.redirect(loginUrl);
      }

      if (isAuthPage && user) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
  } catch (error) {
    // If anything goes wrong with Supabase auth, log it and let the request through
    // rather than crashing the entire site
    console.error('[Proxy] Error during auth check:', error);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

