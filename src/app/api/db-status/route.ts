import { NextResponse } from 'next/server';
import { connectDB, getMongoStatus } from '@/lib/db/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const initialStatus = getMongoStatus();
  if (initialStatus.connected) {
    return NextResponse.json({
      connected: true,
      connecting: false,
    });
  }

  try {
    await connectDB();
    return NextResponse.json({
      connected: true,
      connecting: false,
    });
  } catch {
    const status = getMongoStatus();
    return NextResponse.json({
      connected: status.connected,
      connecting: status.connecting,
    });
  }
}
