import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_TTL_SECONDS,
  comparePassword,
  createAdminSession,
  isAcceptableAdminPassword,
  isJwtSecretConfigured,
  signToken,
} from '@/lib/auth';
import { getUsersCollection } from '@/lib/db/mongodb';
import { checkPersistentRateLimit, getTrustedClientIp, getRateLimitHeaders } from '@/lib/rateLimit';
import { sanitizeEmail, sanitizeString, verifyCsrfOrigin } from '@/lib/security';

export async function POST(request: Request) {
  if (!verifyCsrfOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Request origin was rejected.' }, { status: 403 });
  }

  if (!isJwtSecretConfigured()) {
    return NextResponse.json(
      { success: false, error: 'Admin authentication is not configured.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    let body: { email?: unknown; password?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid request body.' }, { status: 400 });
    }

    const rawEmail = body?.email;
    const rawPassword = body?.password;
    if (
      typeof rawEmail !== 'string' ||
      typeof rawPassword !== 'string' ||
      !rawEmail.trim() ||
      !rawPassword ||
      rawPassword.length > 500
    ) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const email = (sanitizeEmail(rawEmail) || sanitizeString(rawEmail, 254)).toLowerCase();
    const password = rawPassword;
    const clientIp = getTrustedClientIp(request);
    const limits = await Promise.all([
      checkPersistentRateLimit(`login:account:${email}`, 5, 15 * 60),
      ...(clientIp
        ? [checkPersistentRateLimit(`login:ip:${clientIp}`, 20, 15 * 60)]
        : []),
    ]);
    const blockedLimit = limits.find((limit) => !limit.allowed);
    if (blockedLimit) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many login attempts. Please wait ${blockedLimit.resetSeconds} seconds before retrying.`,
        },
        { status: 429, headers: getRateLimitHeaders(blockedLimit) }
      );
    }
    const rateLimitResult = limits[0];

    const usersCollection = await getUsersCollection();
    const dbUser = await usersCollection.findOne({ email });
    const isMatched =
      isAcceptableAdminPassword(password) &&
      dbUser?.role === 'admin' &&
      typeof dbUser.password === 'string' &&
      await comparePassword(password, dbUser.password);

    if (!dbUser || !isMatched) {
      return NextResponse.json(
        { success: false, error: 'Invalid admin credentials.' },
        { status: 401, headers: getRateLimitHeaders(rateLimitResult) }
      );
    }

    const sessionId = randomUUID();
    const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000);
    const token = signToken(
      { role: 'admin', email: dbUser.email, jti: sessionId },
      '12h'
    );
    await createAdminSession(sessionId, dbUser.email, expiresAt);

    const response = NextResponse.json(
      { success: true, message: 'Admin authenticated successfully.' },
      {
        headers: {
          ...getRateLimitHeaders(rateLimitResult),
          'Cache-Control': 'no-store',
        },
      }
    );

    response.cookies.set('adminToken', token, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE
        ? process.env.COOKIE_SECURE === 'true'
        : process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: ADMIN_SESSION_TTL_SECONDS,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[Auth] Admin login failed:', error);
    return NextResponse.json(
      { success: false, error: 'Login could not be completed. Please try again later.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
