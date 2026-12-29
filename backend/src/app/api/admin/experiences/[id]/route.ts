import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { query } from '@/lib/db';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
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

    await query(
      `UPDATE experiences SET
        entry_type = COALESCE($1, entry_type),
        title = $2,
        organization = $3,
        location = $4,
        start_date = $5,
        end_date = $6,
        is_current = $7,
        description = $8,
        organization_url = COALESCE($9, organization_url),
        certificate_url = COALESCE($10, certificate_url),
        highlights = $11::jsonb,
        sort_order = COALESCE($12, sort_order)
      WHERE id = $13`,
      [
        body.entryType ?? null,
        body.role,
        body.company,
        body.location ?? '',
        body.startDate || null,
        body.isCurrent ? null : body.endDate || null,
        body.isCurrent ?? false,
        body.summary,
        body.organizationUrl ?? null,
        body.certificateUrl ?? null,
        JSON.stringify(body.highlights ?? []),
        body.sortOrder ?? null,
        Number(id),
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Update experience failed:', error);
    return NextResponse.json(
      { error: 'Failed to update experience.' },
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
    await query('DELETE FROM experiences WHERE id = $1', [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Delete experience failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete experience.' },
      { status: 500 }
    );
  }
}
