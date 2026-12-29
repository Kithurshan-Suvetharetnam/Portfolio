import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth-server';
import { ensureSchema, pool } from '@/lib/db';

interface AboutParagraphInput {
  lead?: string;
  highlight?: string;
  tail?: string;
  marginNote?: string;
}

interface EducationInput {
  period?: string;
  qualification?: string;
  institution?: string;
  location?: string;
  summary?: string;
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  const client = await pool.connect();
  try {
    await ensureSchema();
    const body = (await request.json()) as {
      name?: string;
      initials?: string;
      monogramLabel?: string;
      role?: string;
      tagline?: string;
      location?: string;
      email?: string;
      phone?: string;
      cvUrl?: string;
      availability?: string;
      aboutText?: string;
      seoTitle?: string;
      seoDescription?: string;
      seoKeywords?: string[];
      portraitNote?: string;
      about?: {
        heading?: string;
        subheading?: string;
        paragraphs?: AboutParagraphInput[];
        education?: EducationInput[];
      };
      contact?: {
        heading?: string;
        subheading?: string;
      };
    };

    await client.query('BEGIN');

    await client.query(
      `INSERT INTO site_settings (
        id, full_name, initials, monogram_label, professional_title, tagline, location,
        email, phone, cv_url, availability, about, portrait_note,
        about_heading, about_subheading, contact_heading, contact_subheading,
        seo_title, seo_description, seo_keywords
      ) VALUES (
        1,
        COALESCE($1, ''),
        COALESCE($2, ''),
        COALESCE($3, 'PORTFOLIO'),
        COALESCE($4, ''),
        COALESCE($5, ''),
        COALESCE($6, ''),
        COALESCE($7, ''),
        COALESCE($8, ''),
        COALESCE($9, ''),
        COALESCE($10, 'Open to opportunities'),
        COALESCE($11, ''),
        COALESCE($12, ''),
        COALESCE($13, ''),
        COALESCE($14, ''),
        COALESCE($15, 'Get in Touch'),
        COALESCE($16, ''),
        COALESCE($17, ''),
        COALESCE($18, ''),
        COALESCE($19::jsonb, '[]'::jsonb)
      )
      ON CONFLICT (id) DO UPDATE SET
        full_name = COALESCE($1, site_settings.full_name),
        initials = COALESCE($2, site_settings.initials),
        monogram_label = COALESCE($3, site_settings.monogram_label),
        professional_title = COALESCE($4, site_settings.professional_title),
        tagline = COALESCE($5, site_settings.tagline),
        location = COALESCE($6, site_settings.location),
        email = COALESCE($7, site_settings.email),
        phone = COALESCE($8, site_settings.phone),
        cv_url = COALESCE($9, site_settings.cv_url),
        availability = COALESCE($10, site_settings.availability),
        about = COALESCE($11, site_settings.about),
        portrait_note = COALESCE($12, site_settings.portrait_note),
        about_heading = COALESCE($13, site_settings.about_heading),
        about_subheading = COALESCE($14, site_settings.about_subheading),
        contact_heading = COALESCE($15, site_settings.contact_heading),
        contact_subheading = COALESCE($16, site_settings.contact_subheading),
        seo_title = COALESCE($17, site_settings.seo_title),
        seo_description = COALESCE($18, site_settings.seo_description),
        seo_keywords = COALESCE($19::jsonb, site_settings.seo_keywords)`,
      [
        body.name ?? null,
        body.initials ?? null,
        body.monogramLabel ?? null,
        body.role ?? null,
        body.tagline ?? null,
        body.location ?? null,
        body.email ?? null,
        body.phone ?? null,
        body.cvUrl ?? null,
        body.availability ?? null,
        body.aboutText ?? null,
        body.portraitNote ?? null,
        body.about?.heading ?? null,
        body.about?.subheading ?? null,
        body.contact?.heading ?? null,
        body.contact?.subheading ?? null,
        body.seoTitle ?? null,
        body.seoDescription ?? null,
        body.seoKeywords ? JSON.stringify(body.seoKeywords) : null,
      ]
    );

    if (Array.isArray(body.about?.paragraphs)) {
      await client.query('DELETE FROM about_paragraphs');
      for (let i = 0; i < body.about.paragraphs.length; i += 1) {
        const p = body.about.paragraphs[i];
        if (!p.lead?.trim() && !p.highlight?.trim() && !p.tail?.trim()) continue;
        await client.query(
          `INSERT INTO about_paragraphs (lead, highlight, tail, margin_note, sort_order)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            p.lead?.trim() ?? '',
            p.highlight?.trim() ?? '',
            p.tail?.trim() ?? '',
            p.marginNote?.trim() ?? '',
            i,
          ]
        );
      }
    }

    if (Array.isArray(body.about?.education)) {
      await client.query('DELETE FROM education_entries');
      for (let i = 0; i < body.about.education.length; i += 1) {
        const edu = body.about.education[i];
        if (!edu.qualification?.trim()) continue;
        await client.query(
          `INSERT INTO education_entries (period, qualification, institution, location, summary, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            edu.period?.trim() ?? '',
            edu.qualification.trim(),
            edu.institution?.trim() ?? '',
            edu.location?.trim() ?? '',
            edu.summary?.trim() ?? '',
            i,
          ]
        );
      }
    }

    await client.query('COMMIT');
    return NextResponse.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save settings.' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
