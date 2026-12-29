import { ensureSchema, query } from './db';

export interface SocialLinkRecord {
  id: number;
  platform: string;
  label: string;
  url: string;
  icon: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface SkillCategoryRecord {
  id: number;
  name: string;
  description: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface AboutParagraphRecord {
  id: number;
  lead: string;
  highlight: string;
  tail: string;
  marginNote: string;
  sortOrder: number;
}

export interface EducationEntryRecord {
  id: number;
  period: string;
  qualification: string;
  institution: string;
  location: string;
  summary: string;
  sortOrder: number;
}

export interface ResumeVersionRecord {
  id: number;
  title: string;
  versionLabel: string;
  isActive: boolean;
  downloadCount: number;
  uploadedAt: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
}

export interface SiteSettingsRecord {
  name: string;
  initials: string;
  monogramLabel: string;
  role: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  cvUrl: string;
  availability: string;
  aboutText: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  portraitNote: string;
  figureHeightCm: string;
  engineeringAnnotations: Array<{ id: string; label: string; code: string }>;
  about: {
    heading: string;
    subheading: string;
    paragraphs: AboutParagraphRecord[];
    education: EducationEntryRecord[];
  };
  contact: {
    heading: string;
    subheading: string;
    email: string;
    phone: string;
    location: string;
    availability: string;
  };
  servicesAndNotes: Record<string, unknown>;
  additionalSettings: Record<string, unknown>;
}

export interface SkillRecord {
  id: number;
  categoryId: number;
  slug: string;
  name: string;
  category: string;
  skillType: 'technical' | 'soft' | 'tool';
  proficiency: number;
  yearsExperience: number | null;
  toolKind: string;
  measurement: string;
  years: string;
  stickyNote: string;
  tags: string[];
  redCallout: string;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export interface ExperienceRecord {
  id: number;
  entryType: 'work' | 'education' | 'certification' | 'volunteer';
  period: string;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  role: string;
  company: string;
  location: string;
  organizationUrl: string;
  certificateUrl: string;
  summary: string;
  engineeringNote: string;
  highlights: string[];
  isVisible: boolean;
  sortOrder: number;
}

export interface ProjectImageRecord {
  id: number;
  imageUrl: string;
  altText: string;
  caption: string;
  imageType: 'cover' | 'gallery' | 'thumbnail';
  sortOrder: number;
}

export interface ProjectRecord {
  id: number;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role: string;
  mediumTag: string;
  summary: string;
  description: string;
  liveUrl: string;
  repositoryUrl: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  artworkVariant: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    surfaceTint: string;
  };
  metrics: Array<{ label: string; value: string }>;
  stack: string[];
  images: ProjectImageRecord[];
  steps: Array<{
    id: string;
    stepNum: string;
    title: string;
    narrative: string;
    annotation: string;
  }>;
  codeSnippet: { filename: string; language: string; code: string };
  resultsNote: string;
  published: boolean;
  sortOrder: number;
}

export interface ServiceRecord {
  id: number;
  title: string;
  slug: string;
  description: string;
  icon: string;
  features: string[];
  isVisible: boolean;
  sortOrder: number;
}

export interface PortfolioSectionRecord {
  id: number;
  sectionKey: string;
  title: string;
  subtitle: string;
  content: Record<string, unknown>;
  layoutType: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface ContactMessageRecord {
  id: number;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied' | 'archived' | 'spam';
  adminNotes: string;
  repliedAt: string | null;
  createdAt: string;
}

function formatPeriod(startDate: Date | null, endDate: Date | null, isCurrent: boolean): string {
  const startYear = startDate ? new Date(startDate).getUTCFullYear() : '';
  const endYear = isCurrent ? 'Present' : endDate ? new Date(endDate).getUTCFullYear() : '';
  if (startYear && endYear) return `${startYear} – ${endYear}`;
  if (startYear) return `${startYear}`;
  return endYear ? `${endYear}` : '';
}

export async function getPortfolioSnapshot(includeDrafts = false) {
  await ensureSchema();

  const [
    settingsRes,
    socialRes,
    categoriesRes,
    skillsRes,
    expRes,
    projRes,
    projTechRes,
    projImgRes,
    servicesRes,
    sectionsRes,
    aboutParagraphsRes,
    educationRes,
    resumesRes,
  ] = await Promise.all([
    query<{
      full_name: string;
      initials: string;
      monogram_label: string;
      professional_title: string;
      tagline: string;
      location: string;
      email: string;
      phone: string;
      cv_url: string;
      availability: string;
      about: string;
      portrait_note: string;
      about_heading: string;
      about_subheading: string;
      contact_heading: string;
      contact_subheading: string;
      seo_title: string;
      seo_description: string;
      seo_keywords: string[];
      additional_settings: Record<string, unknown>;
    }>('SELECT * FROM site_settings WHERE id = 1 LIMIT 1'),
    query<{
      id: number;
      platform: string;
      label: string;
      url: string;
      icon: string;
      is_visible: boolean;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM social_links ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM social_links WHERE is_visible = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    query<{
      id: number;
      name: string;
      description: string;
      sort_order: number;
      is_visible: boolean;
    }>('SELECT * FROM skill_categories ORDER BY sort_order ASC, id ASC'),
    query<{
      id: number;
      category_id: number;
      category_name: string;
      slug: string;
      name: string;
      skill_type: 'technical' | 'soft' | 'tool';
      proficiency: number | null;
      years_experience: string | null;
      description: string;
      icon: string;
      is_featured: boolean;
      is_visible: boolean;
      metadata: Record<string, unknown>;
      sort_order: number;
    }>(
      `SELECT s.*, sc.name AS category_name
       FROM skills s
       JOIN skill_categories sc ON sc.id = s.category_id
       ${includeDrafts ? '' : 'WHERE s.is_visible = TRUE'}
       ORDER BY s.sort_order ASC, s.id ASC`
    ),
    query<{
      id: number;
      entry_type: 'work' | 'education' | 'certification' | 'volunteer';
      title: string;
      organization: string;
      location: string;
      start_date: Date | null;
      end_date: Date | null;
      is_current: boolean;
      description: string;
      organization_url: string;
      certificate_url: string;
      highlights: string[];
      is_visible: boolean;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM experiences ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM experiences WHERE is_visible = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    query<{
      id: number;
      slug: string;
      project_number: string;
      title: string;
      subtitle: string;
      category: string;
      role: string;
      year: string;
      summary: string;
      description: string;
      live_url: string;
      repository_url: string;
      status: 'draft' | 'published' | 'archived';
      is_featured: boolean;
      artwork_variant: string;
      palette: ProjectRecord['palette'];
      metrics: Array<{ label: string; value: string }>;
      results_note: string;
      metadata: Record<string, unknown>;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM projects ORDER BY sort_order ASC, id ASC'
        : `SELECT * FROM projects WHERE status = 'published' ORDER BY sort_order ASC, id ASC`
    ),
    query<{
      project_id: number;
      name: string;
      sort_order: number;
    }>(
      `SELECT pt.project_id, t.name, pt.sort_order
       FROM project_technologies pt
       JOIN technologies t ON t.id = pt.technology_id
       ORDER BY pt.sort_order ASC, t.name ASC`
    ),
    query<{
      id: number;
      project_id: number;
      image_url: string;
      alt_text: string;
      caption: string;
      image_type: 'cover' | 'gallery' | 'thumbnail';
      sort_order: number;
    }>('SELECT * FROM project_images ORDER BY sort_order ASC, id ASC'),
    query<{
      id: number;
      title: string;
      slug: string;
      description: string;
      icon: string;
      features: string[];
      is_visible: boolean;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM services ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM services WHERE is_visible = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    query<{
      id: number;
      section_key: string;
      title: string;
      subtitle: string;
      content: Record<string, unknown>;
      layout_type: string;
      is_visible: boolean;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM portfolio_sections ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM portfolio_sections WHERE is_visible = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    query<{
      id: number;
      lead: string;
      highlight: string;
      tail: string;
      margin_note: string;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM about_paragraphs ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM about_paragraphs WHERE is_visible = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    query<{
      id: number;
      period: string;
      qualification: string;
      institution: string;
      location: string;
      summary: string;
      sort_order: number;
    }>(
      includeDrafts
        ? 'SELECT * FROM education_entries ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM education_entries WHERE is_visible = TRUE ORDER BY sort_order ASC, id ASC'
    ),
    query<{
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
    ),
  ]);

  const rawSettings = settingsRes.rows[0];
  const extra = (rawSettings?.additional_settings ?? {}) as Record<string, unknown>;

  const services: ServiceRecord[] = servicesRes.rows.map((srv) => ({
    id: Number(srv.id),
    title: srv.title,
    slug: srv.slug,
    description: srv.description,
    icon: srv.icon,
    features: srv.features ?? [],
    isVisible: srv.is_visible,
    sortOrder: srv.sort_order,
  }));

  const sections: PortfolioSectionRecord[] = sectionsRes.rows.map((sec) => ({
    id: Number(sec.id),
    sectionKey: sec.section_key,
    title: sec.title,
    subtitle: sec.subtitle,
    content: sec.content ?? {},
    layoutType: sec.layout_type,
    isVisible: sec.is_visible,
    sortOrder: sec.sort_order,
  }));

  const aboutParagraphs: AboutParagraphRecord[] = aboutParagraphsRes.rows.map((p) => ({
    id: Number(p.id),
    lead: p.lead,
    highlight: p.highlight,
    tail: p.tail,
    marginNote: p.margin_note,
    sortOrder: p.sort_order,
  }));

  const educationEntries: EducationEntryRecord[] = educationRes.rows.map((e) => ({
    id: Number(e.id),
    period: e.period,
    qualification: e.qualification,
    institution: e.institution,
    location: e.location,
    summary: e.summary,
    sortOrder: e.sort_order,
  }));

  const resumes: ResumeVersionRecord[] = resumesRes.rows.map((r) => ({
    id: Number(r.id),
    title: r.title,
    versionLabel: r.version_label,
    isActive: r.is_active,
    downloadCount: Number(r.download_count),
    uploadedAt: new Date(r.uploaded_at).toISOString(),
    originalName: r.original_name,
    fileSize: Number(r.file_size),
    mimeType: r.mime_type,
  }));

  const hasActiveResume = resumes.some((r) => r.isActive);

  const settings: SiteSettingsRecord = rawSettings
    ? {
        name: rawSettings.full_name,
        initials: rawSettings.initials,
        monogramLabel:
          rawSettings.monogram_label ||
          (extra.monogramLabel as string) ||
          (rawSettings.initials ? `${rawSettings.initials} · PORTFOLIO` : 'PORTFOLIO'),
        role: rawSettings.professional_title,
        tagline: rawSettings.tagline,
        location: rawSettings.location,
        email: rawSettings.email,
        phone: rawSettings.phone,
        cvUrl: hasActiveResume ? '/api/resume' : rawSettings.cv_url || '',
        availability: rawSettings.availability,
        aboutText: rawSettings.about,
        seoTitle: rawSettings.seo_title,
        seoDescription: rawSettings.seo_description,
        seoKeywords: rawSettings.seo_keywords ?? [],
        portraitNote:
          rawSettings.portrait_note ||
          (extra.portraitNote as string) ||
          rawSettings.availability,
        figureHeightCm: (extra.figureHeightCm as string) || '100%',
        engineeringAnnotations: [],
        about: {
          heading: rawSettings.about_heading || '',
          subheading: rawSettings.about_subheading || '',
          paragraphs: aboutParagraphs,
          education: educationEntries,
        },
        contact: {
          heading: rawSettings.contact_heading || 'Get in Touch',
          subheading: rawSettings.contact_subheading || '',
          email: rawSettings.email,
          phone: rawSettings.phone,
          location: rawSettings.location,
          availability: rawSettings.availability,
        },
        servicesAndNotes: {
          services,
          contact: {
            heading: rawSettings.contact_heading || 'Get in Touch',
            subheading: rawSettings.contact_subheading || '',
            email: rawSettings.email,
            phone: rawSettings.phone,
            location: rawSettings.location,
            availability: rawSettings.availability,
          },
        },
        additionalSettings: extra,
      }
    : {
        name: '',
        initials: '',
        monogramLabel: 'PORTFOLIO',
        role: '',
        tagline: '',
        location: '',
        email: '',
        phone: '',
        cvUrl: '',
        availability: 'Open to opportunities',
        aboutText: '',
        seoTitle: '',
        seoDescription: '',
        seoKeywords: [],
        portraitNote: '',
        figureHeightCm: '',
        engineeringAnnotations: [],
        about: {
          heading: '',
          subheading: '',
          paragraphs: [],
          education: [],
        },
        contact: {
          heading: 'Get in Touch',
          subheading: '',
          email: '',
          phone: '',
          location: '',
          availability: 'Open to opportunities',
        },
        servicesAndNotes: {},
        additionalSettings: {},
      };

  const socialLinks: SocialLinkRecord[] = socialRes.rows.map((row) => ({
    id: Number(row.id),
    platform: row.platform,
    label: row.label,
    url: row.url,
    icon: row.icon,
    isVisible: row.is_visible,
    sortOrder: row.sort_order,
  }));

  const skillCategories: SkillCategoryRecord[] = categoriesRes.rows.map((c) => ({
    id: Number(c.id),
    name: c.name,
    description: c.description,
    sortOrder: c.sort_order,
    isVisible: c.is_visible,
  }));

  const skills: SkillRecord[] = skillsRes.rows.map((row) => {
    const meta = (row.metadata ?? {}) as Record<string, unknown>;
    const yrsNum = row.years_experience ? Number(row.years_experience) : null;
    return {
      id: Number(row.id),
      categoryId: Number(row.category_id),
      slug: row.slug,
      name: row.name,
      category: row.category_name,
      skillType: row.skill_type,
      proficiency: row.proficiency ?? 85,
      yearsExperience: yrsNum,
      toolKind: (meta.toolKind as string) || row.icon || 'compass',
      measurement: (meta.measurement as string) || `${row.proficiency ?? 85}%`,
      years: yrsNum !== null ? `${yrsNum} yrs` : 'Core',
      stickyNote: row.description,
      tags: (meta.tags as string[]) ?? [],
      redCallout: (meta.redCallout as string) || row.skill_type,
      isFeatured: row.is_featured,
      isVisible: row.is_visible,
      sortOrder: row.sort_order,
    };
  });

  const experiences: ExperienceRecord[] = expRes.rows.map((row) => ({
    id: Number(row.id),
    entryType: row.entry_type,
    period: formatPeriod(row.start_date, row.end_date, row.is_current),
    startDate: row.start_date ? new Date(row.start_date).toISOString().slice(0, 10) : null,
    endDate: row.end_date ? new Date(row.end_date).toISOString().slice(0, 10) : null,
    isCurrent: row.is_current,
    role: row.title,
    company: row.organization,
    location: row.location,
    organizationUrl: row.organization_url,
    certificateUrl: row.certificate_url,
    summary: row.description,
    engineeringNote: `// ${row.entry_type}`,
    highlights: row.highlights ?? [],
    isVisible: row.is_visible,
    sortOrder: row.sort_order,
  }));

  const techByProject = new Map<number, string[]>();
  for (const t of projTechRes.rows) {
    const pid = Number(t.project_id);
    const list = techByProject.get(pid) ?? [];
    list.push(t.name);
    techByProject.set(pid, list);
  }

  const imagesByProject = new Map<number, ProjectImageRecord[]>();
  for (const img of projImgRes.rows) {
    const pid = Number(img.project_id);
    const list = imagesByProject.get(pid) ?? [];
    list.push({
      id: Number(img.id),
      imageUrl: img.image_url,
      altText: img.alt_text,
      caption: img.caption,
      imageType: img.image_type,
      sortOrder: img.sort_order,
    });
    imagesByProject.set(pid, list);
  }

  const projects: ProjectRecord[] = projRes.rows.map((row) => {
    const pid = Number(row.id);
    const meta = (row.metadata ?? {}) as Record<string, unknown>;
    const stack = techByProject.get(pid) ?? [];
    return {
      id: pid,
      slug: row.slug,
      number: row.project_number,
      title: row.title,
      subtitle: row.subtitle,
      category: row.category,
      year: row.year,
      role: row.role,
      mediumTag: row.category || stack.slice(0, 3).join(' · '),
      summary: row.summary,
      description: row.description,
      liveUrl: row.live_url,
      repositoryUrl: row.repository_url,
      status: row.status,
      isFeatured: row.is_featured,
      artworkVariant: row.artwork_variant || 'cobalt-dance',
      palette: row.palette ?? {
        primary: '#1f4fd8',
        secondary: '#0f766e',
        accent: '#ffb703',
        surfaceTint: 'rgba(31, 79, 216, 0.14)',
      },
      metrics: row.metrics ?? [],
      stack,
      images: imagesByProject.get(pid) ?? [],
      steps: (meta.steps as ProjectRecord['steps']) ?? [],
      codeSnippet: (meta.codeSnippet as ProjectRecord['codeSnippet']) ?? {
        filename: '',
        language: '',
        code: '',
      },
      resultsNote: row.results_note,
      published: row.status === 'published',
      sortOrder: row.sort_order,
    };
  });

  return {
    settings,
    socialLinks,
    skillCategories,
    skills,
    experiences,
    projects,
    services,
    sections,
    resumes,
  };
}

export async function getContactMessages(): Promise<ContactMessageRecord[]> {
  await ensureSchema();
  const res = await query<{
    id: number;
    sender_name: string;
    sender_email: string;
    subject: string;
    message: string;
    status: ContactMessageRecord['status'];
    admin_notes: string;
    replied_at: Date | null;
    created_at: Date;
  }>('SELECT * FROM contact_messages ORDER BY created_at DESC');

  return res.rows.map((row) => ({
    id: Number(row.id),
    senderName: row.sender_name,
    senderEmail: row.sender_email,
    subject: row.subject,
    message: row.message,
    status: row.status,
    adminNotes: row.admin_notes,
    repliedAt: row.replied_at ? new Date(row.replied_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}
