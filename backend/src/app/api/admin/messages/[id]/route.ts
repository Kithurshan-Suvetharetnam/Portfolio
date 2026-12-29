import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { query } from '@/lib/db';

const ALLOWED_STATUSES = ['unread', 'read', 'replied', 'archived', 'spam'] as const;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: (typeof ALLOWED_STATUSES)[number];
      adminNotes?: string;
    };

    if (body.status && !ALLOWED_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    await query(
      `UPDATE contact_messages SET
        status = COALESCE($1, status),
        admin_notes = COALESCE($2, admin_notes),
        replied_at = CASE WHEN $1 = 'replied' THEN NOW() ELSE replied_at END
       WHERE id = $3`,
      [body.status ?? null, body.adminNotes ?? null, Number(id)]
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Update message failed:', error);
    return NextResponse.json(
      { error: 'Failed to update message.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await query('DELETE FROM contact_messages WHERE id = $1', [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Delete message failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete message.' },
      { status: 500 }
    );
  }
}
