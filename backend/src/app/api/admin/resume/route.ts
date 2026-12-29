import path from 'node:path';
import { del, put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, pool, query } from '@/lib/db';

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB

const ALLOWED_RESUME_TYPES: Record<string, { ext: string; magic: number[] }> = {
  'application/pdf': { ext: '.pdf', magic: [0x25, 0x50, 0x44, 0x46, 0x2d] }, // %PDF-
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    ext: '.docx',
    magic: [0x50, 0x4b, 0x03, 0x04], // PK\x03\x04 (ZIP)
  },
};

function matchesResumeSignature(bytes: Buffer, mimeType: string, fileName: string): boolean {
  const spec = ALLOWED_RESUME_TYPES[mimeType];
  if (!spec) return false;
  if (!fileName.toLowerCase().endsWith(spec.ext)) return false;
  if (bytes.length < spec.magic.length) return false;
  return spec.magic.every((byte, idx) => bytes[idx] === byte);
}

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  await ensureSchema();
  const res = await query<{
    id: number;
    title: string;
    version_label: string;
    is_active: boolean;
    download_count: string;
    uploaded_at: Date;
    original_name: string;
    file_size: string;
    mime_type: string;
  }>(
    `SELECT rv.id, rv.title, rv.version_label, rv.is_active, rv.download_count, rv.uploaded_at,
            ma.original_name, ma.file_size, ma.mime_type
     FROM resume_versions rv
     JOIN media_assets ma ON ma.id = rv.media_id
     ORDER BY rv.is_active DESC, rv.uploaded_at DESC`
  );

  return NextResponse.json({
    resumes: res.rows.map((r) => ({
      id: Number(r.id),
      title: r.title,
      versionLabel: r.version_label,
      isActive: r.is_active,
      downloadCount: Number(r.download_count),
      uploadedAt: new Date(r.uploaded_at).toISOString(),
      originalName: r.original_name,
      fileSize: Number(r.file_size),
      mimeType: r.mime_type,
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const client = await pool.connect();
  let uploadedBlobUrl: string | null = null;
  try {
    await ensureSchema();
    const formData = await request.formData();
    const file = formData.get('file');
    const titleInput = formData.get('title');
    const versionInput = formData.get('versionLabel');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Please select a resume file to upload.' }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Resume file must be between 1 byte and 4 MB.' },
        { status: 400 }
      );
    }

    const mimeType = file.type.trim().toLowerCase();
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!matchesResumeSignature(bytes, mimeType, file.name)) {
      return NextResponse.json(
        { error: 'Only valid PDF or DOCX resume files with matching MIME type and signature are allowed.' },
        { status: 400 }
      );
    }

    const safeOriginal = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileName = `${Date.now()}-${safeOriginal}`;
    const blob = await put(`resumes/${fileName}`, bytes, {
      access: 'public',
      contentType: mimeType,
      addRandomSuffix: true,
    });
    uploadedBlobUrl = blob.url;

    const title =
      typeof titleInput === 'string' && titleInput.trim()
        ? titleInput.trim()
        : safeOriginal.replace(/\.[^.]+$/, '');
    const versionLabel =
      typeof versionInput === 'string' ? versionInput.trim() : '';

    await client.query('BEGIN');

    const mediaRes = await client.query<{ id: number }>(
      `INSERT INTO media_assets (
        file_name, original_name, file_url, storage_path, file_type, mime_type, file_size, uploaded_by
      ) VALUES ($1, $2, $3, $4, 'resume', $5, $6, $7)
      RETURNING id`,
      [fileName, safeOriginal, blob.url, blob.pathname, mimeType, file.size, auth.session.userId]
    );

    const mediaId = Number(mediaRes.rows[0].id);

    // Deactivate previous active resume and set this newly uploaded one as active
    await client.query('UPDATE resume_versions SET is_active = FALSE WHERE is_active = TRUE');

    const rvRes = await client.query<{ id: number }>(
      `INSERT INTO resume_versions (title, media_id, version_label, is_active)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id`,
      [title, mediaId, versionLabel]
    );

    await client.query('COMMIT');

    return NextResponse.json(
      { ok: true, id: Number(rvRes.rows[0].id) },
      { status: 201 }
    );
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    if (uploadedBlobUrl) {
      await del(uploadedBlobUrl).catch((err) => {
        console.error('Failed to clean up uploaded resume blob after error:', err);
      });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload resume.' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
