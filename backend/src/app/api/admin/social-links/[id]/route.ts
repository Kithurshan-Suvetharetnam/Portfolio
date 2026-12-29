import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, query } from '@/lib/db';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    await ensureSchema();
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      return NextResponse.json({ error: 'Invalid link ID.' }, { status: 400 });
    }

    const body = (await request.json()) as {
      platform?: string;
      label?: string;
      url?: string;
      isVisible?: boolean;
    };

    const platform = body.platform?.trim() ?? '';
    const label = body.label?.trim() || platform;
    const url = body.url?.trim() ?? '';

    if (!platform || !url) {
      return NextResponse.json(
        { error: 'Platform and URL are required.' },
        { status: 400 }
      );
    }

    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: 'Please enter a valid URL (including https://).' },
        { status: 400 }
      );
    }

    await query(
      `UPDATE social_links
       SET platform = $1,
           label = $2,
           url = $3,
           is_visible = COALESCE($4, is_visible),
           updated_at = NOW()
       WHERE id = $5`,
      [platform, label, url, body.isVisible ?? true, numId]
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update link.' },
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
    await ensureSchema();
    const { id } = await context.params;
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      return NextResponse.json({ error: 'Invalid link ID.' }, { status: 400 });
    }

    await query('DELETE FROM social_links WHERE id = $1', [numId]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete link.' },
      { status: 500 }
    );
  }
}
