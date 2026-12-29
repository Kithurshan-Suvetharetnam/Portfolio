import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { hashPassword } from './password';

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
  schemaInitPromise?: Promise<void>;
};

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not configured.');
  }
  return url;
}

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: getConnectionString(),
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

globalForPg.pgPool = pool;

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

const SCHEMA_SQL = `
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_email ON admin_users (LOWER(email));

CREATE TABLE IF NOT EXISTS admin_sessions (
  id BIGSERIAL PRIMARY KEY,
  admin_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  refresh_token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGSERIAL PRIMARY KEY,
  admin_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_assets (
  id BIGSERIAL PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  file_type VARCHAR(50) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  alt_text VARCHAR(250) NOT NULL DEFAULT '',
  uploaded_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resume_versions (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  media_id BIGINT NOT NULL REFERENCES media_assets(id) ON DELETE RESTRICT,
  version_label VARCHAR(50) NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  download_count BIGINT NOT NULL DEFAULT 0,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_resume ON resume_versions (is_active) WHERE is_active = TRUE;

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name VARCHAR(150) NOT NULL,
  initials VARCHAR(20) NOT NULL,
  professional_title VARCHAR(200) NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  location VARCHAR(200) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(50) NOT NULL DEFAULT '',
  availability VARCHAR(100) NOT NULL DEFAULT 'Open to opportunities',
  about TEXT NOT NULL DEFAULT '',
  profile_image_id BIGINT REFERENCES media_assets(id) ON DELETE SET NULL,
  seo_title VARCHAR(200) NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  seo_keywords JSONB NOT NULL DEFAULT '[]'::jsonb,
  additional_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS social_links (
  id BIGSERIAL PRIMARY KEY,
  platform VARCHAR(50) NOT NULL,
  label VARCHAR(100) NOT NULL,
  url TEXT NOT NULL,
  icon VARCHAR(100) NOT NULL DEFAULT '',
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (platform, label)
);

CREATE TABLE IF NOT EXISTS navigation_items (
  id BIGSERIAL PRIMARY KEY,
  label VARCHAR(100) NOT NULL,
  section_key VARCHAR(100) NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS skills (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES skill_categories(id) ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(150) NOT NULL UNIQUE,
  skill_type VARCHAR(30) NOT NULL DEFAULT 'technical' CHECK (skill_type IN ('technical', 'soft', 'tool')),
  proficiency INTEGER CHECK (proficiency BETWEEN 0 AND 100),
  years_experience NUMERIC(4,1),
  description TEXT NOT NULL DEFAULT '',
  icon VARCHAR(150) NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiences (
  id BIGSERIAL PRIMARY KEY,
  entry_type VARCHAR(30) NOT NULL CHECK (entry_type IN ('work', 'education', 'certification', 'volunteer')),
  title VARCHAR(200) NOT NULL,
  organization VARCHAR(200) NOT NULL,
  location VARCHAR(200) NOT NULL DEFAULT '',
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL DEFAULT '',
  organization_url TEXT NOT NULL DEFAULT '',
  certificate_url TEXT NOT NULL DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS projects (
  id BIGSERIAL PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  project_number VARCHAR(30) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  subtitle VARCHAR(250) NOT NULL DEFAULT '',
  category VARCHAR(100) NOT NULL DEFAULT '',
  role VARCHAR(150) NOT NULL DEFAULT '',
  year VARCHAR(20) NOT NULL DEFAULT '',
  summary TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  repository_url TEXT NOT NULL DEFAULT '',
  status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  artwork_variant VARCHAR(100) NOT NULL DEFAULT '',
  palette JSONB NOT NULL DEFAULT '{}'::jsonb,
  metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
  results_note TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS technologies (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(150) NOT NULL UNIQUE,
  icon VARCHAR(150) NOT NULL DEFAULT '',
  category VARCHAR(100) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_technologies (
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  technology_id BIGINT NOT NULL REFERENCES technologies(id) ON DELETE RESTRICT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, technology_id)
);

CREATE TABLE IF NOT EXISTS project_images (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(250) NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  image_type VARCHAR(30) NOT NULL DEFAULT 'gallery' CHECK (image_type IN ('cover', 'gallery', 'thumbnail')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_sections (
  id BIGSERIAL PRIMARY KEY,
  section_key VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  layout_type VARCHAR(100) NOT NULL DEFAULT 'default',
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon VARCHAR(150) NOT NULL DEFAULT '',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id BIGSERIAL PRIMARY KEY,
  person_name VARCHAR(150) NOT NULL,
  person_role VARCHAR(150) NOT NULL DEFAULT '',
  organization VARCHAR(150) NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  profile_image_url TEXT NOT NULL DEFAULT '',
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGSERIAL PRIMARY KEY,
  sender_name VARCHAR(150) NOT NULL,
  sender_email VARCHAR(255) NOT NULL,
  subject VARCHAR(250) NOT NULL DEFAULT 'Portfolio Inquiry',
  message TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived', 'spam')),
  admin_notes TEXT NOT NULL DEFAULT '',
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS about_paragraphs (
  id BIGSERIAL PRIMARY KEY,
  lead TEXT NOT NULL DEFAULT '',
  highlight TEXT NOT NULL DEFAULT '',
  tail TEXT NOT NULL DEFAULT '',
  margin_note VARCHAR(150) NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education_entries (
  id BIGSERIAL PRIMARY KEY,
  period VARCHAR(80) NOT NULL DEFAULT '',
  qualification VARCHAR(200) NOT NULL,
  institution VARCHAR(200) NOT NULL DEFAULT '',
  location VARCHAR(200) NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS monogram_label VARCHAR(80) NOT NULL DEFAULT 'PORTFOLIO';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS portrait_note VARCHAR(250) NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS cv_url TEXT NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_heading VARCHAR(250) NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS about_subheading VARCHAR(250) NOT NULL DEFAULT '';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_heading VARCHAR(200) NOT NULL DEFAULT 'Get in Touch';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS contact_subheading TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  reset_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at ON rate_limits (reset_at);
`;

async function migrateLegacyAboutJson(): Promise<void> {
  const countRes = await pool.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM about_paragraphs'
  );
  if (Number(countRes.rows[0]?.count ?? 0) > 0) return;

  const settingsRes = await pool.query<{
    additional_settings: Record<string, unknown> | null;
  }>('SELECT additional_settings FROM site_settings WHERE id = 1 LIMIT 1');

  const extra = settingsRes.rows[0]?.additional_settings;
  if (!extra) return;

  const aboutObj = (extra.about ?? {}) as Record<string, unknown>;
  const snObj = (extra.servicesAndNotes ?? {}) as Record<string, unknown>;
  const contactObj = (snObj.contact ?? {}) as Record<string, unknown>;

  await pool.query(
    `UPDATE site_settings
     SET monogram_label = COALESCE(NULLIF($1, ''), monogram_label),
         portrait_note = COALESCE(NULLIF($2, ''), portrait_note),
         about_heading = COALESCE(NULLIF($3, ''), about_heading),
         about_subheading = COALESCE(NULLIF($4, ''), about_subheading),
         contact_heading = COALESCE(NULLIF($5, ''), contact_heading),
         contact_subheading = COALESCE(NULLIF($6, ''), contact_subheading)
     WHERE id = 1`,
    [
      typeof extra.monogramLabel === 'string' ? extra.monogramLabel : '',
      typeof extra.portraitNote === 'string' ? extra.portraitNote : '',
      typeof aboutObj.heading === 'string' ? aboutObj.heading : '',
      typeof aboutObj.subheading === 'string' ? aboutObj.subheading : '',
      typeof contactObj.heading === 'string' ? contactObj.heading : '',
      typeof contactObj.subheading === 'string' ? contactObj.subheading : '',
    ]
  );

  const paragraphs = Array.isArray(aboutObj.paragraphs)
    ? (aboutObj.paragraphs as Array<Record<string, unknown>>)
    : [];
  for (let i = 0; i < paragraphs.length; i += 1) {
    const p = paragraphs[i];
    await pool.query(
      `INSERT INTO about_paragraphs (lead, highlight, tail, margin_note, sort_order)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        typeof p.lead === 'string' ? p.lead : '',
        typeof p.highlight === 'string' ? p.highlight : '',
        typeof p.tail === 'string' ? p.tail : '',
        typeof p.marginNote === 'string' ? p.marginNote : '',
        i,
      ]
    );
  }
}

export async function ensureSchema(): Promise<void> {
  if (!globalForPg.schemaInitPromise) {
    globalForPg.schemaInitPromise = pool
      .query(SCHEMA_SQL)
      .then(() => migrateLegacyAboutJson())
      .catch((err) => {
        globalForPg.schemaInitPromise = undefined;
        throw err;
      });
  }
  return globalForPg.schemaInitPromise;
}

/**
 * Ensures an admin user exists in `admin_users` using configured env vars
 * (`ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD`) when the table is empty.
 */
export async function ensureAdminFromEnv(): Promise<void> {
  const existing = await query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM admin_users'
  );
  if (Number(existing.rows[0]?.count ?? 0) > 0) return;

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Admin';

  if (!email || !password) return;

  const passwordHash = hashPassword(password);
  await query(
    `INSERT INTO admin_users (email, name, password_hash, role, is_active)
     VALUES ($1, $2, $3, 'admin', TRUE)
     ON CONFLICT ((LOWER(email))) DO NOTHING`,
    [email, name, passwordHash]
  );
}
