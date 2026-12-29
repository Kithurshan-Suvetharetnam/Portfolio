import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, query } from '@/lib/db';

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

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    await ensureSchema();
    const body = (await request.json()) as {
      slug?: string;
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
      : await resolveCategoryId(body.category || 'Technical Skills');

    const slug =
      body.slug?.trim() ||
      `${body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36).slice(-4)}`;

    const yearsParsed =
      body.yearsExperience ??
      (body.years ? parseFloat(body.years) || null : null);

    const metadata = {
      toolKind: body.toolKind || 'compass',
      measurement: body.measurement || `${body.proficiency ?? 85}%`,
      tags: body.tags ?? [],
      redCallout: body.redCallout || body.skillType || 'technical',
    };

    const res = await query<{ id: number }>(
      `INSERT INTO skills (
        category_id, name, slug, skill_type, proficiency, years_experience,
        description, icon, is_featured, metadata, sort_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
      RETURNING id`,
      [
        categoryId,
        body.name,
        slug,
        body.skillType || 'technical',
        body.proficiency ?? 85,
        yearsParsed,
        body.stickyNote ?? '',
        body.toolKind || 'compass',
        body.isFeatured ?? true,
        JSON.stringify(metadata),
        body.sortOrder ?? 99,
      ]
    );

    return NextResponse.json({ id: Number(res.rows[0]?.id), slug }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create skill.' },
      { status: 500 }
    );
  }
}
