import { NextResponse } from 'next/server';
import { ensureAdminFromEnv, query } from '@/lib/db';
import { verifyPassword } from '@/lib/password';
import { SESSION_COOKIE_NAME, signAdminSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    await ensureAdminFromEnv();

    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.toLowerCase().trim() ?? '';
    const password = body.password ?? '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const result = await query<{
      id: number;
      email: string;
      name: string;
      password_hash: string;
      is_active: boolean;
    }>(
      'SELECT id, email, name, password_hash, is_active FROM admin_users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email]
    );

    const user = result.rows[0];
    if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    await query('UPDATE admin_users SET last_login_at = NOW() WHERE id = $1', [user.id]);

    const token = await signAdminSession({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name },
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Authentication error: ${error.message}`
            : 'Authentication failed.',
      },
      { status: 500 }
    );
  }
}
