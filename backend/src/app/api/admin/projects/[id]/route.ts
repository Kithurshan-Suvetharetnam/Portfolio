import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { query } from '@/lib/db';

async function syncProjectTechnologies(projectId: number, stack: string[]) {
  await query('DELETE FROM project_technologies WHERE project_id = $1', [projectId]);
  for (let i = 0; i < stack.length; i++) {
    const name = stack[i].trim();
    if (!name) continue;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const techRes = await query<{ id: number }>(
      `INSERT INTO technologies (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [name, slug || `tech-${i}`]
    );
    await query(
      `INSERT INTO project_technologies (project_id, technology_id, sort_order)
       VALUES ($1, $2, $3)
       ON CONFLICT (project_id, technology_id) DO NOTHING`,
      [projectId, Number(techRes.rows[0].id), i + 1]
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const projectId = Number(id);
    const body = (await request.json()) as {
      number?: string;
      title: string;
      subtitle?: string;
      category?: string;
      year?: string;
      role?: string;
      summary: string;
      description?: string;
      liveUrl?: string;
      repositoryUrl?: string;
      status?: 'draft' | 'published' | 'archived';
      isFeatured?: boolean;
      published?: boolean;
      artworkVariant?: string;
      palette?: Record<string, string>;
      metrics?: Array<{ label: string; value: string }>;
      stack?: string[];
      steps?: Array<Record<string, string>>;
      codeSnippet?: { filename: string; language: string; code: string };
      resultsNote?: string;
      sortOrder?: number;
    };

    const status =
      body.status ??
      (body.published !== undefined
        ? body.published
          ? 'published'
          : 'draft'
        : null);

    const metadata =
      body.steps !== undefined || body.codeSnippet !== undefined
        ? JSON.stringify({
            steps: body.steps ?? [],
            codeSnippet: body.codeSnippet ?? {
              filename: 'index.ts',
              language: 'ts',
              code: '',
            },
          })
        : null;

    await query(
      `UPDATE projects SET
        project_number = COALESCE($1, project_number),
        title = $2,
        subtitle = COALESCE($3, subtitle),
        category = COALESCE($4, category),
        year = COALESCE($5, year),
        role = COALESCE($6, role),
        summary = $7,
        description = COALESCE($8, description),
        live_url = COALESCE($9, live_url),
        repository_url = COALESCE($10, repository_url),
        status = COALESCE($11, status),
        is_featured = COALESCE($12, is_featured),
        artwork_variant = COALESCE($13, artwork_variant),
        palette = COALESCE($14::jsonb, palette),
        metrics = COALESCE($15::jsonb, metrics),
        results_note = COALESCE($16, results_note),
        metadata = COALESCE($17::jsonb, metadata),
        sort_order = COALESCE($18, sort_order)
      WHERE id = $19`,
      [
        body.number ?? null,
        body.title,
        body.subtitle ?? null,
        body.category ?? null,
        body.year ?? null,
        body.role ?? null,
        body.summary,
        body.description ?? null,
        body.liveUrl ?? null,
        body.repositoryUrl ?? null,
        status,
        body.isFeatured ?? null,
        body.artworkVariant ?? null,
        body.palette ? JSON.stringify(body.palette) : null,
        body.metrics ? JSON.stringify(body.metrics) : null,
        body.resultsNote ?? null,
        metadata,
        body.sortOrder ?? null,
        projectId,
      ]
    );

    if (body.stack !== undefined) {
      await syncProjectTechnologies(projectId, body.stack);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Update project failed:', error);
    return NextResponse.json(
      { error: 'Failed to update project.' },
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
    await query('DELETE FROM projects WHERE id = $1', [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Delete project failed:', error);
    return NextResponse.json(
      { error: 'Failed to delete project.' },
      { status: 500 }
    );
  }
}
