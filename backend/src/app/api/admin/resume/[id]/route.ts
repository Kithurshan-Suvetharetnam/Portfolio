import { del } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, pool } from '@/lib/db';

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const client = await pool.connect();
  try {
    await ensureSchema();
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      return NextResponse.json({ error: 'Invalid resume ID.' }, { status: 400 });
    }

    await client.query('BEGIN');
    await client.query('UPDATE resume_versions SET is_active = FALSE WHERE is_active = TRUE');
    await client.query('UPDATE resume_versions SET is_active = TRUE WHERE id = $1', [numId]);
    await client.query('COMMIT');

    return NextResponse.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to activate resume.' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const client = await pool.connect();
  try {
    await ensureSchema();
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      return NextResponse.json({ error: 'Invalid resume ID.' }, { status: 400 });
    }

    await client.query('BEGIN');
    const res = await client.query<{ media_id: number; file_url: string }>(
      `SELECT rv.media_id, ma.file_url
       FROM resume_versions rv
       JOIN media_assets ma ON ma.id = rv.media_id
       WHERE rv.id = $1`,
      [numId]
    );

    const row = res.rows[0];
    if (!row) {
      await client.query('ROLLBACK');
      return NextResponse.json({ error: 'Resume not found.' }, { status: 404 });
    }

    await client.query('DELETE FROM resume_versions WHERE id = $1', [numId]);
    await client.query('DELETE FROM media_assets WHERE id = $1', [row.media_id]);
    await client.query('COMMIT');

    if (row.file_url && row.file_url.startsWith('https://')) {
      await del(row.file_url).catch((err) => {
        console.error('Failed to delete resume blob after DB commit:', err);
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete resume.' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
