import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { query } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/password';
import { SESSION_COOKIE_NAME, signAdminSession } from '@/lib/session';

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      name?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const userRes = await query<{
      id: number;
      email: string;
      name: string;
      password_hash: string;
    }>('SELECT id, email, name, password_hash FROM admin_users WHERE id = $1', [
      auth.session.userId,
    ]);

    const user = userRes.rows[0];
    if (!user) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const nextName = body.name?.trim() || user.name;
    let nextHash = user.password_hash;

    if (body.newPassword) {
      if (!body.currentPassword || !verifyPassword(body.currentPassword, user.password_hash)) {
        return NextResponse.json(
          { error: 'Current password is incorrect.' },
          { status: 400 }
        );
      }
      if (body.newPassword.length < 8) {
        return NextResponse.json(
          { error: 'New password must be at least 8 characters.' },
          { status: 400 }
        );
      }
      nextHash = hashPassword(body.newPassword);
    }

    await query(
      'UPDATE admin_users SET name = $1, password_hash = $2 WHERE id = $3',
      [nextName, nextHash, user.id]
    );

    const token = await signAdminSession({
      userId: user.id,
      email: user.email,
      name: nextName,
    });

    const response = NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, name: nextName },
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
    console.error('Password update failed:', error);
    return NextResponse.json(
      { error: 'Failed to update account.' },
      { status: 500 }
    );
  }
}
