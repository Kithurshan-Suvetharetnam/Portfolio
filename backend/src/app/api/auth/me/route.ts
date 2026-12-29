import { NextResponse } from 'next/server';
import { getServerAdminSession } from '@/lib/auth-server';

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({
    user: { id: session.userId, email: session.email, name: session.name },
  });
}
