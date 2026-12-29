import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, query } from '@/lib/db';

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  await ensureSchema();
  const res = await query<{
    id: number;
    platform: string;
    label: string;
    url: string;
    icon: string;
    is_visible: boolean;
    sort_order: number;
  }>('SELECT * FROM social_links ORDER BY sort_order ASC, id ASC');

  return NextResponse.json({
    socialLinks: res.rows.map((r) => ({
      id: Number(r.id),
      platform: r.platform,
      label: r.label,
      url: r.url,
      icon: r.icon,
      isVisible: r.is_visible,
      sortOrder: r.sort_order,
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    await ensureSchema();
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

    const res = await query<{ id: number }>(
      `INSERT INTO social_links (platform, label, url, is_visible)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (platform, label) DO UPDATE SET
         url = EXCLUDED.url,
         is_visible = EXCLUDED.is_visible,
         updated_at = NOW()
       RETURNING id`,
      [platform, label, url, body.isVisible ?? true]
    );

    return NextResponse.json({ ok: true, id: Number(res.rows[0]?.id) }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save link.' },
      { status: 500 }
    );
  }
}
