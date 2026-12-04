import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getOwnerCredentials,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { loginId?: string; password?: string };
    const loginId = (body.loginId ?? '').trim();
    const password = body.password ?? '';

    const expected = getOwnerCredentials();

    if (loginId !== expected.loginId || password !== expected.password) {
      return NextResponse.json({ error: 'Invalid Login ID or Password.' }, { status: 401 });
    }

    const token = await createSessionToken(loginId);
    const response = NextResponse.json({ ok: true });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
