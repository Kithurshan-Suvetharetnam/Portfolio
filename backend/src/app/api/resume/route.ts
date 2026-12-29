import { NextResponse } from 'next/server';
import { ensureSchema, query } from '@/lib/db';

export async function GET() {
  try {
    await ensureSchema();
    const res = await query<{
      id: number;
      original_name: string;
      file_url: string;
      mime_type: string;
    }>(
      `SELECT rv.id, ma.original_name, ma.file_url, ma.mime_type
       FROM resume_versions rv
       JOIN media_assets ma ON ma.id = rv.media_id
       WHERE rv.is_active = TRUE
       LIMIT 1`
    );

    const active = res.rows[0];
    if (!active) {
      return NextResponse.json(
        { error: 'No active resume has been uploaded yet.' },
        { status: 404 }
      );
    }

    if (!active.file_url || !active.file_url.startsWith('https://')) {
      return NextResponse.json(
        { error: 'Active resume is not stored in Vercel Blob yet. Please re-upload it in the admin dashboard.' },
        { status: 404 }
      );
    }

    const upstream = await fetch(active.file_url, { cache: 'no-store' });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: 'Resume file could not be loaded.' },
        { status: 404 }
      );
    }

    await query(
      'UPDATE resume_versions SET download_count = download_count + 1 WHERE id = $1',
      [active.id]
    );

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': active.mime_type || 'application/pdf',
        'Content-Disposition': `attachment; filename="${active.original_name}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Resume file could not be loaded.' },
      { status: 404 }
    );
  }
}
