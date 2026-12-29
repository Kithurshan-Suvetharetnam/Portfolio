import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  verifyAdminSession,
  type AdminSessionPayload,
} from './session';

export async function getServerAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminSession(token);
}

export async function requireAdminApi(): Promise<
  { session: AdminSessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getServerAdminSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: 'Unauthorized. Please sign in at /admin/login.' },
        { status: 401 }
      ),
    };
  }
  return { session };
}
