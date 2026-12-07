import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const auth = await verifyAuth(request);

    if (!auth || auth.role !== 'admin') {
      return NextResponse.json(
        { authenticated: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        email: auth.email,
        role: auth.role,
      },
    });
  } catch {
    return NextResponse.json(
      { authenticated: false, error: 'Session verification failed' },
      { status: 401 }
    );
  }
}
