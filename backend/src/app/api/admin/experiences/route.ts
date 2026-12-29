import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, query } from '@/lib/db';

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    await ensureSchema();
    const body = (await request.json()) as {
      entryType?: 'work' | 'education' | 'certification' | 'volunteer';
      startDate?: string | null;
      endDate?: string | null;
      isCurrent?: boolean;
      role: string;
      company: string;
      location?: string;
      organizationUrl?: string;
      certificateUrl?: string;
      summary: string;
      highlights?: string[];
      sortOrder?: number;
    };

    const res = await query<{ id: number }>(
      `INSERT INTO experiences (
        entry_type, title, organization, location,
        start_date, end_date, is_current, description,
        organization_url, certificate_url, highlights, sort_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12)
      RETURNING id`,
      [
        body.entryType || 'work',
        body.role,
        body.company,
        body.location ?? '',
        body.startDate || null,
        body.isCurrent ? null : body.endDate || null,
        body.isCurrent ?? false,
        body.summary,
        body.organizationUrl ?? '',
        body.certificateUrl ?? '',
        JSON.stringify(body.highlights ?? []),
        body.sortOrder ?? 99,
      ]
    );

    return NextResponse.json({ id: Number(res.rows[0]?.id) }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create experience.' },
      { status: 500 }
    );
  }
}
