import { NextResponse } from 'next/server';
import { getAuthTokenFromRequest, revokeAdminSession, verifyToken, type TokenPayload } from '@/lib/auth';
import { verifyCsrfOrigin } from '@/lib/security';

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Request origin was rejected.' }, { status: 403 });
  }

  let revocationFailed = false;
  const token = getAuthTokenFromRequest(request);
  const payload = token ? verifyToken<TokenPayload>(token) : null;
  if (payload?.jti) {
    try {
      await revokeAdminSession(payload.jti);
    } catch (error) {
      console.error('[Auth] Could not revoke admin session:', error);
      revocationFailed = true;
    }
  }

  const response = NextResponse.json(
    revocationFailed
      ? { success: false, error: 'Session revocation failed. The session expires automatically.' }
      : { success: true, message: 'Logged out successfully.' },
    {
      status: revocationFailed ? 503 : 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 0,
    expires: new Date(0),
    path: '/',
  };

  response.cookies.set('adminToken', '', cookieOptions);
  response.cookies.set('token', '', cookieOptions);
  return response;
}
