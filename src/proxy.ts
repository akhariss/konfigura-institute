import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';

const publicRoutes = ['/login', '/register', '/forgot-password', '/'];
const authPageRoutes = ['/login', '/register'];

export async function proxy(request: NextRequest) {
  const { supabaseResponse, user, supabase } = await updateSession(request);
  const pathname = request.nextUrl.pathname;

  // Allow public routes and API auth routes
  if (
    publicRoutes.some((route) => pathname === route) ||
    pathname.startsWith('/api/auth')
  ) {
    // If user is logged in and trying to access auth pages, redirect to dashboard
    if (user && authPageRoutes.includes(pathname)) {
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      const redirectUrl =
        profile?.role === 'admin' ? '/admin/dashboard' : '/student/courses';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }
    return supabaseResponse;
  }

  // Require auth for all other routes
  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(url);
  }

  // Role-based route protection for admin routes
  if (pathname.startsWith('/admin')) {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin' && profile?.role !== 'instructor') {
      return NextResponse.redirect(new URL('/student/courses', request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
