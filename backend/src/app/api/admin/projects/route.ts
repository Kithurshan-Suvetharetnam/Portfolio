import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, query } from '@/lib/db';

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

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    await ensureSchema();
    const body = (await request.json()) as {
      slug?: string;
      number: string;
      title: string;
      subtitle: string;
      category?: string;
      year: string;
      role: string;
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

    const slug =
      body.slug?.trim() ||
      body.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString(36).slice(-4);

    const status =
      body.status ?? (body.published === false ? 'draft' : 'published');

    const metadata = {
      steps: body.steps ?? [],
      codeSnippet: body.codeSnippet ?? {
        filename: 'index.ts',
        language: 'ts',
        code: '',
      },
    };

    const res = await query<{ id: number }>(
      `INSERT INTO projects (
        slug, project_number, title, subtitle, category, role, year,
        summary, description, live_url, repository_url, status, is_featured,
        artwork_variant, palette, metrics, results_note, metadata, sort_order
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13,
        $14, $15::jsonb, $16::jsonb, $17, $18::jsonb, $19
      )
      RETURNING id`,
      [
        slug,
        body.number || `No. 0${Date.now().toString().slice(-2)}`,
        body.title,
        body.subtitle ?? '',
        body.category || 'Full-Stack',
        body.role ?? '',
        body.year || '2026',
        body.summary,
        body.description ?? '',
        body.liveUrl ?? '',
        body.repositoryUrl ?? '',
        status,
        body.isFeatured ?? false,
        body.artworkVariant || 'cobalt-dance',
        JSON.stringify(body.palette ?? {}),
        JSON.stringify(body.metrics ?? []),
        body.resultsNote ?? '',
        JSON.stringify(metadata),
        body.sortOrder ?? 99,
      ]
    );

    const projectId = Number(res.rows[0]?.id);
    if (body.stack?.length) {
      await syncProjectTechnologies(projectId, body.stack);
    }

    return NextResponse.json({ id: projectId, slug }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create project.' },
      { status: 500 }
    );
  }
}
