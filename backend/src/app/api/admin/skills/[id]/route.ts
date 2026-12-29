import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { query } from '@/lib/db';

async function resolveCategoryId(categoryName: string): Promise<number> {
  const cleanName = categoryName.trim() || 'Technical Skills';
  const res = await query<{ id: number }>(
    `INSERT INTO skill_categories (name)
     VALUES ($1)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [cleanName]
  );
  return Number(res.rows[0].id);
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const skillId = Number(id);
    const body = (await request.json()) as {
      name: string;
      category?: string;
      categoryId?: number;
      skillType?: 'technical' | 'soft' | 'tool';
      proficiency?: number;
      yearsExperience?: number | null;
      toolKind?: string;
      measurement?: string;
      years?: string;
      stickyNote?: string;
      tags?: string[];
      redCallout?: string;
      isFeatured?: boolean;
      sortOrder?: number;
    };

    const categoryId = body.categoryId
      ? Number(body.categoryId)
      : body.category
        ? await resolveCategoryId(body.category)
        : null;

    const yearsParsed =
      body.yearsExperience !== undefined
        ? body.yearsExperience
        : body.years
          ? parseFloat(body.years) || null
          : null;

    const metadata = {
      toolKind: body.toolKind || 'compass',
      measurement: body.measurement || `${body.proficiency ?? 85}%`,
      tags: body.tags ?? [],
      redCallout: body.redCallout || body.skillType || 'technical',
    };

    await query(
      `UPDATE skills SET
        category_id = COALESCE($1, category_id),
        name = $2,
        skill_type = COALESCE($3, skill_type),
        proficiency = COALESCE($4, proficiency),
        years_experience = $5,
        description = $6,
        icon = COALESCE($7, icon),
        is_featured = COALESCE($8, is_featured),
        metadata = $9::jsonb,
        sort_order = COALESCE($10, sort_order)
      WHERE id = $11`,
      [
        categoryId,
        body.name,
        body.skillType ?? null,
        body.proficiency ?? null,
        yearsParsed,
        body.stickyNote ?? '',
        body.toolKind ?? null,
        body.isFeatured ?? null,
        JSON.stringify(metadata),
        body.sortOrder ?? null,
        skillId,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Update skill failed:', error);
    return NextResponse.json(
      { error: 'Failed to update skill.' },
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
    await query('DELETE FROM skills WHERE id = $1', [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Delete skill failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete skill.' },
      { status: 500 }
    );
  }
}
