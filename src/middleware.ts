import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = await verifySessionToken(token);

  // Protect /owner routes
  if (pathname === '/owner' || pathname.startsWith('/owner/')) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Protect /api/leads routes (allow public POST /api/leads for trial pass form)
  if (pathname === '/api/leads' || pathname.startsWith('/api/leads/')) {
    const isPublicCreate = pathname === '/api/leads' && request.method === 'POST';
    if (!isPublicCreate && !isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
  }

  // If already logged in and visiting /login, redirect straight to /owner
  if (pathname === '/login' && isAuthenticated) {
    const ownerUrl = new URL('/owner', request.url);
    return NextResponse.redirect(ownerUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/owner/:path*', '/api/leads/:path*', '/login'],
};
