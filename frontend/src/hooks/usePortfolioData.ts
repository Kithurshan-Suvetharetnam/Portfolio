import { useEffect, useState } from 'react';
import { CONTACT_PAGE } from '../data/coloredPencil';
import { STUDIO_PROFILE, type StudioProfile } from '../data/profile';
import {
  PROJECTS_GALLERY,
  type ProjectCaseStudyData,
} from '../data/projects';
import {
  ABOUT_SPREAD,
  SKILLS_TOOLBOX,
  type SkillGroup,
} from '../data/sketchbook';

export interface LivePortfolioState {
  profile: StudioProfile;
  about: typeof ABOUT_SPREAD;
  skillGroups: SkillGroup[];
  projects: ProjectCaseStudyData[];
  contact: typeof CONTACT_PAGE;
  source: 'static' | 'postgresql';
}

const INITIAL_STATE: LivePortfolioState = {
  profile: STUDIO_PROFILE,
  about: ABOUT_SPREAD,
  skillGroups: SKILLS_TOOLBOX.groups,
  projects: PROJECTS_GALLERY.projects,
  contact: CONTACT_PAGE,
  source: 'static',
};

interface ApiSocialLink {
  platform: string;
  label: string;
  url: string;
  isVisible?: boolean;
}

interface ApiSkill {
  id: number | string;
  name: string;
  category: string;
  skillType?: 'technical' | 'soft' | 'tool';
  stickyNote?: string;
  tags?: string[];
  redCallout?: string;
}

interface ApiProject {
  id: number | string;
  slug?: string;
  number?: string;
  title?: string;
  subtitle?: string;
  category?: string;
  year?: string;
  role?: string;
  mediumTag?: string;
  summary?: string;
  description?: string;
  liveUrl?: string;
  repositoryUrl?: string;
  status?: string;
  metrics?: Array<{ label: string; value: string }>;
  stack?: string[];
  images?: Array<{ imageUrl: string; altText?: string; imageType?: string }>;
  steps?: ProjectCaseStudyData['steps'];
  codeSnippet?: ProjectCaseStudyData['codeSnippet'];
  resultsNote?: string;
}

interface ApiPortfolioResponse {
  settings?: {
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
    portraitNote?: string;
    about?: Partial<typeof ABOUT_SPREAD>;
    contact?: Partial<typeof CONTACT_PAGE>;
    servicesAndNotes?: {
      contact?: Partial<typeof CONTACT_PAGE>;
    };
    additionalSettings?: {
      cvUrl?: string;
      githubUrl?: string;
      linkedinUrl?: string;
    };
  };
  socialLinks?: ApiSocialLink[];
  skills?: ApiSkill[];
  projects?: ApiProject[];
}

function stripAdminCopy(value?: string): string | undefined {
  if (!value) return undefined;
  if (/\/admin/i.test(value) || /manage .* in/i.test(value)) return undefined;
  return value;
}

function mapApiSkillsToGroups(skills: ApiSkill[]): SkillGroup[] {
  const technicalSkills = skills.filter((s) => s.skillType !== 'soft');
  if (!technicalSkills.length) return SKILLS_TOOLBOX.groups;

  const buckets: Record<SkillGroup['name'], SkillGroup['items']> = {
    Frontend: [],
    'Backend & Database': [],
    'AI & NLP': [],
    Tools: [],
  };

  for (const s of technicalSkills) {
    const cat = (s.category || '').toLowerCase();
    let groupName: SkillGroup['name'] = 'Tools';
    if (cat.includes('front') || cat.includes('ui') || cat.includes('web')) {
      groupName = 'Frontend';
    } else if (
      cat.includes('back') ||
      cat.includes('data') ||
      cat.includes('sql') ||
      cat.includes('server')
    ) {
      groupName = 'Backend & Database';
    } else if (
      cat.includes('ai') ||
      cat.includes('nlp') ||
      cat.includes('ml') ||
      cat.includes('python')
    ) {
      groupName = 'AI & NLP';
    }

    buckets[groupName].push({
      id: String(s.id),
      name: s.name,
      detail: s.stickyNote || s.redCallout || '',
      tags: Array.isArray(s.tags) && s.tags.length ? s.tags : [s.name],
    });
  }

  return SKILLS_TOOLBOX.groups.map((defaultGroup) => ({
    ...defaultGroup,
    items:
      buckets[defaultGroup.name].length > 0
        ? buckets[defaultGroup.name]
        : defaultGroup.items,
  }));
}

function mapApiProject(p: ApiProject, idx: number): ProjectCaseStudyData {
  const fallback =
    PROJECTS_GALLERY.projects.find(
      (fp) =>
        fp.id === p.slug ||
        fp.title.toLowerCase() === (p.title || '').toLowerCase()
    ) ?? PROJECTS_GALLERY.projects[idx % PROJECTS_GALLERY.projects.length];

  const coverImg =
    p.images?.find((img) => img.imageType === 'cover')?.imageUrl ||
    p.images?.[0]?.imageUrl ||
    fallback.coverImage;

  const coverAlt =
    p.images?.find((img) => img.imageType === 'cover')?.altText ||
    p.images?.[0]?.altText ||
    fallback.coverAlt;

  const hasValidSteps = Array.isArray(p.steps) && p.steps.length > 0;
  const hasValidCode = Boolean(p.codeSnippet?.code?.trim());

  return {
    ...fallback,
    id: String(p.slug || p.id || fallback.id),
    number: p.number || fallback.number,
    title: p.title?.trim() || fallback.title,
    subtitle: p.subtitle?.trim() || fallback.subtitle,
    year: p.year?.trim() || fallback.year,
    role: p.role?.trim() || fallback.role,
    mediumTag: p.mediumTag?.trim() || fallback.mediumTag,
    summary: p.summary?.trim() || fallback.summary,
    coverImage: coverImg,
    coverAlt,
    liveUrl: p.liveUrl?.trim() || fallback.liveUrl,
    repositoryUrl: p.repositoryUrl?.trim() || fallback.repositoryUrl,
    metrics:
      Array.isArray(p.metrics) && p.metrics.length
        ? p.metrics
        : fallback.metrics,
    stack:
      Array.isArray(p.stack) && p.stack.length ? p.stack : fallback.stack,
    steps: hasValidSteps ? p.steps! : fallback.steps,
    codeSnippet: hasValidCode ? p.codeSnippet! : fallback.codeSnippet,
    resultsNote: p.resultsNote?.trim() || fallback.resultsNote,
  };
}

/**
 * Loads live CMS data from Next.js + PostgreSQL (`/api/portfolio`),
 * falling back cleanly to static defaults if the backend is offline or fields are incomplete.
 */
export function usePortfolioData(): LivePortfolioState {
  const [state, setState] = useState<LivePortfolioState>(INITIAL_STATE);

  useEffect(() => {
    let active = true;

    fetch('/api/portfolio', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<ApiPortfolioResponse>) : null))
      .then((payload) => {
        if (!active || !payload?.settings) return;

        const s = payload.settings;
        const sn = s.servicesAndNotes;
        const socials = payload.socialLinks ?? [];
        const githubLink = socials.find((l) =>
          l.platform.toLowerCase().includes('github')
        )?.url;
        const linkedinLink = socials.find((l) =>
          l.platform.toLowerCase().includes('linkedin')
        )?.url;

        setState({
          profile: {
            ...STUDIO_PROFILE,
            name: s.name?.trim() || STUDIO_PROFILE.name,
            initials: s.initials?.trim() || STUDIO_PROFILE.initials,
            monogramLabel: s.monogramLabel?.trim() || STUDIO_PROFILE.monogramLabel,
            role: s.role?.trim() || STUDIO_PROFILE.role,
            tagline: s.tagline?.trim() || STUDIO_PROFILE.tagline,
            location: s.location?.trim() || STUDIO_PROFILE.location,
            email: s.email?.trim() || STUDIO_PROFILE.email,
            phone: s.phone?.trim() || STUDIO_PROFILE.phone,
            githubUrl:
              githubLink ||
              s.additionalSettings?.githubUrl ||
              STUDIO_PROFILE.githubUrl,
            linkedinUrl:
              linkedinLink ||
              s.additionalSettings?.linkedinUrl ||
              STUDIO_PROFILE.linkedinUrl,
            cvUrl:
              s.cvUrl?.trim() ||
              s.additionalSettings?.cvUrl ||
              STUDIO_PROFILE.cvUrl,
            portraitNote: s.portraitNote?.trim() || STUDIO_PROFILE.portraitNote,
          },
          about: {
            ...ABOUT_SPREAD,
            heading:
              stripAdminCopy(s.about?.heading as string | undefined) ||
              ABOUT_SPREAD.heading,
            subheading:
              stripAdminCopy(s.about?.subheading as string | undefined) ||
              ABOUT_SPREAD.subheading,
            paragraphs:
              Array.isArray(s.about?.paragraphs) && s.about.paragraphs.length
                ? s.about.paragraphs.map((p) => ({ ...p, id: String(p.id) }))
                : ABOUT_SPREAD.paragraphs,
            education:
              Array.isArray(s.about?.education) && s.about.education.length
                ? s.about.education.map((e) => ({ ...e, id: String(e.id) }))
                : ABOUT_SPREAD.education,
          },
          skillGroups: payload.skills?.length
            ? mapApiSkillsToGroups(payload.skills)
            : SKILLS_TOOLBOX.groups,
          projects: payload.projects?.length
            ? payload.projects.map((p, idx) => mapApiProject(p, idx))
            : PROJECTS_GALLERY.projects,
          contact: {
            ...CONTACT_PAGE,
            heading:
              stripAdminCopy(s.contact?.heading || sn?.contact?.heading) ||
              CONTACT_PAGE.heading,
            subheading:
              stripAdminCopy(s.contact?.subheading || sn?.contact?.subheading) ||
              CONTACT_PAGE.subheading,
            email: s.email?.trim() || s.contact?.email || sn?.contact?.email || CONTACT_PAGE.email,
            phone: s.phone?.trim() || s.contact?.phone || sn?.contact?.phone || CONTACT_PAGE.phone,
            location:
              s.location?.trim() ||
              s.contact?.location ||
              sn?.contact?.location ||
              CONTACT_PAGE.location,
            availability:
              s.availability?.trim() ||
              s.contact?.availability ||
              sn?.contact?.availability ||
              CONTACT_PAGE.availability,
          },
          source: 'postgresql',
        });
      })
      .catch(() => {
        // Keep static defaults when backend is not running
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
