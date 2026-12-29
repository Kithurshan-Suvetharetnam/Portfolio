'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  ContactMessageRecord,
  ExperienceRecord,
  ProjectRecord,
  ResumeVersionRecord,
  SiteSettingsRecord,
  SkillRecord,
  SocialLinkRecord,
} from '@/lib/portfolio-repo';

type TabId =
  | 'overview'
  | 'profile'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'messages'
  | 'security';

interface AdminUser {
  id: number;
  email: string;
  name: string;
}

interface DashboardData {
  settings: SiteSettingsRecord;
  skills: SkillRecord[];
  experiences: ExperienceRecord[];
  projects: ProjectRecord[];
  socialLinks: SocialLinkRecord[];
  resumes: ResumeVersionRecord[];
  messages: ContactMessageRecord[];
}

interface AdminDashboardClientProps {
  initialUser: AdminUser;
  initialData: DashboardData;
}

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

const TAB_META: Array<{ id: TabId; label: string; group: 'content' | 'system' }> = [
  { id: 'overview', label: 'Overview', group: 'content' },
  { id: 'profile', label: 'Hero & Profile', group: 'content' },
  { id: 'about', label: 'About & Education', group: 'content' },
  { id: 'skills', label: 'Technical Stack', group: 'content' },
  { id: 'experience', label: 'Experience', group: 'content' },
  { id: 'projects', label: 'Projects', group: 'content' },
  { id: 'messages', label: 'Contact Inbox', group: 'system' },
  { id: 'security', label: 'Account & Security', group: 'system' },
];

export const AdminDashboardClient: React.FC<AdminDashboardClientProps> = ({
  initialUser,
  initialData,
}) => {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser>(initialUser);
  const [data, setData] = useState<DashboardData>(initialData);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  // Structured About, Education & Contact state (no raw JSON)
  const [aboutHeading, setAboutHeading] = useState(
    () => initialData.settings.about.heading || ''
  );
  const [aboutSubheading, setAboutSubheading] = useState(
    () => initialData.settings.about.subheading || ''
  );
  const [aboutParagraphs, setAboutParagraphs] = useState(() =>
    (initialData.settings.about.paragraphs ?? []).map((p) => ({
      lead: p.lead || '',
      highlight: p.highlight || '',
      tail: p.tail || '',
      marginNote: p.marginNote || '',
    }))
  );
  const [educationList, setEducationList] = useState(() =>
    (initialData.settings.about.education ?? []).map((edu) => ({
      period: edu.period || '',
      qualification: edu.qualification || '',
      institution: edu.institution || '',
      location: edu.location || '',
      summary: edu.summary || '',
    }))
  );
  const [contactHeading, setContactHeading] = useState(
    () => initialData.settings.contact?.heading || 'Get in Touch'
  );
  const [contactSubheading, setContactSubheading] = useState(
    () => initialData.settings.contact?.subheading || ''
  );

  // Social Links state
  const [newSocial, setNewSocial] = useState({
    platform: 'GitHub',
    label: 'GitHub',
    url: '',
  });

  // Resume Upload state
  const [resumeTitle, setResumeTitle] = useState('');
  const [resumeVersion, setResumeVersion] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Skills state
  const [skillQuery, setSkillQuery] = useState('');
  const [skillDrawerOpen, setSkillDrawerOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillRecord | null>(null);
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Frontend Development',
    skillType: 'technical' as 'technical' | 'soft' | 'tool',
    proficiency: 85,
    yearsExperience: '2.0',
    toolKind: 'compass',
    stickyNote: '',
    tags: 'React.js, JavaScript',
  });

  // Experience state
  const [expDrawerOpen, setExpDrawerOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<ExperienceRecord | null>(null);
  const [newExp, setNewExp] = useState({
    entryType: 'work' as 'work' | 'education' | 'certification' | 'volunteer',
    startDate: '2026-01-01',
    endDate: '',
    isCurrent: true,
    role: '',
    company: '',
    location: 'Batticaloa, Sri Lanka',
    summary: '',
    highlights: '',
  });

  // Projects state
  const [projectFilter, setProjectFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [projectQuery, setProjectQuery] = useState('');
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [newProject, setNewProject] = useState({
    number: `No. 0${initialData.projects.length + 1}`,
    title: '',
    subtitle: '',
    category: 'Full-Stack',
    year: '2026',
    role: 'Full-Stack Developer',
    liveUrl: '',
    repositoryUrl: '',
    status: 'published' as 'draft' | 'published' | 'archived',
    isFeatured: false,
    summary: '',
    stack: 'React.js, Node.js, PostgreSQL',
    resultsNote: '',
  });

  // Messages inbox state
  const [msgFilter, setMsgFilter] = useState<'all' | 'unread' | 'read' | 'replied' | 'archived'>('all');
  const [selectedMsgId, setSelectedMsgId] = useState<number | null>(
    initialData.messages[0]?.id ?? null
  );

  // Account security state
  const [accountName, setAccountName] = useState(initialUser.name);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const showToast = (ok: boolean, text: string) => {
    setToast({ ok, text });
  };

  const refreshAll = async () => {
    const res = await fetch('/api/admin/overview', { cache: 'no-store' });
    if (res.status === 401) {
      router.replace('/admin/login');
      return;
    }
    if (res.ok) {
      const fresh = (await res.json()) as DashboardData & { user?: AdminUser };
      setData({
        settings: fresh.settings,
        skills: fresh.skills,
        experiences: fresh.experiences,
        projects: fresh.projects,
        socialLinks: fresh.socialLinks ?? [],
        resumes: fresh.resumes ?? [],
        messages: fresh.messages,
      });
      setAboutHeading(fresh.settings.about.heading || '');
      setAboutSubheading(fresh.settings.about.subheading || '');
      setAboutParagraphs(
        (fresh.settings.about.paragraphs ?? []).map((p) => ({
          lead: p.lead || '',
          highlight: p.highlight || '',
          tail: p.tail || '',
          marginNote: p.marginNote || '',
        }))
      );
      setEducationList(
        (fresh.settings.about.education ?? []).map((edu) => ({
          period: edu.period || '',
          qualification: edu.qualification || '',
          institution: edu.institution || '',
          location: edu.location || '',
          summary: edu.summary || '',
        }))
      );
      setContactHeading(fresh.settings.contact?.heading || 'Get in Touch');
      setContactSubheading(fresh.settings.contact?.subheading || '');
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  };

  // Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.settings.name,
          initials: data.settings.initials,
          monogramLabel: data.settings.monogramLabel,
          role: data.settings.role,
          tagline: data.settings.tagline,
          location: data.settings.location,
          email: data.settings.email,
          phone: data.settings.phone,
          availability: data.settings.availability,
          aboutText: data.settings.aboutText,
          seoTitle: data.settings.seoTitle,
          seoDescription: data.settings.seoDescription,
          portraitNote: data.settings.portraitNote,
          figureHeightCm: data.settings.figureHeightCm,
          engineeringAnnotations: data.settings.engineeringAnnotations,
        }),
      });
      if (!res.ok) throw new Error('Failed to save profile');
      await refreshAll();
      showToast(true, 'Cover & profile settings saved.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  // Social Links CRUD
  const handleAddSocialLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSocial.url.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/social-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSocial),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(payload.error || 'Failed to save link');
      setNewSocial({ platform: 'LinkedIn', label: 'LinkedIn', url: '' });
      await refreshAll();
      showToast(true, 'Social link saved.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateSocialLink = async (link: SocialLinkRecord) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/social-links/${link.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: link.platform,
          label: link.label,
          url: link.url,
          isVisible: link.isVisible,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(payload.error || 'Failed to update link');
      await refreshAll();
      showToast(true, `${link.platform} link updated.`);
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSocialLink = async (id: number) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/social-links/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete link');
      await refreshAll();
      showToast(true, 'Social link deleted.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  // Resume Upload & Management
  const handleUploadResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) {
      showToast(false, 'Please choose a PDF or DOCX resume file.');
      return;
    }
    if (resumeFile.size === 0 || resumeFile.size > 4 * 1024 * 1024) {
      showToast(false, 'Resume file must be between 1 byte and 4 MB.');
      return;
    }
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append('file', resumeFile);
      formData.append('title', resumeTitle);
      formData.append('versionLabel', resumeVersion);

      const res = await fetch('/api/admin/resume', {
        method: 'POST',
        body: formData,
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(payload.error || 'Upload failed');
      setResumeFile(null);
      setResumeTitle('');
      setResumeVersion('');
      await refreshAll();
      showToast(true, 'Resume uploaded and set as active for download.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleActivateResume = async (id: number) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/resume/${id}`, { method: 'PATCH' });
      if (!res.ok) throw new Error('Failed to activate resume');
      await refreshAll();
      showToast(true, 'Active resume updated.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Activation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteResume = async (id: number) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/resume/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete resume');
      await refreshAll();
      showToast(true, 'Resume deleted.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  // Structured About, Education & Contact Save
  const handleSaveAboutAndNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          availability: data.settings.availability,
          about: {
            heading: aboutHeading,
            subheading: aboutSubheading,
            paragraphs: aboutParagraphs,
            education: educationList,
          },
          contact: {
            heading: contactHeading,
            subheading: contactSubheading,
          },
        }),
      });
      if (!res.ok) throw new Error('Failed to save About & Education');
      await refreshAll();
      showToast(true, 'About, Education & Contact saved to database tables.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  // Skills CRUD
  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newSkill,
          yearsExperience: parseFloat(newSkill.yearsExperience) || null,
          tags: newSkill.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          sortOrder: data.skills.length + 1,
        }),
      });
      if (!res.ok) throw new Error('Failed to create skill');
      setNewSkill({
        name: '',
        category: 'Frontend Development',
        skillType: 'technical',
        proficiency: 85,
        yearsExperience: '2.0',
        toolKind: 'compass',
        stickyNote: '',
        tags: 'React.js, JavaScript',
      });
      setSkillDrawerOpen(false);
      await refreshAll();
      showToast(true, 'Added new skill.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Could not add skill.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEditedSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/skills/${editingSkill.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSkill),
      });
      if (!res.ok) throw new Error('Failed to update skill');
      setEditingSkill(null);
      await refreshAll();
      showToast(true, `Updated "${editingSkill.name}".`);
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const requestDeleteSkill = (skill: SkillRecord) => {
    setConfirmState({
      title: 'Delete skill?',
      description: `Remove "${skill.name}" from your Technical Stack? This action cannot be undone.`,
      confirmLabel: 'Delete skill',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/skills/${skill.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete skill');
        await refreshAll();
        showToast(true, `Removed "${skill.name}".`);
      },
    });
  };

  // Experience CRUD
  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/experiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newExp,
          highlights: newExp.highlights
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          sortOrder: data.experiences.length + 1,
        }),
      });
      if (!res.ok) throw new Error('Failed to add milestone');
      setNewExp({
        entryType: 'work',
        startDate: '2026-01-01',
        endDate: '',
        isCurrent: true,
        role: '',
        company: '',
        location: 'Batticaloa, Sri Lanka',
        summary: '',
        highlights: '',
      });
      setExpDrawerOpen(false);
      await refreshAll();
      showToast(true, 'Added timeline milestone.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Failed to create milestone.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEditedExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/experiences/${editingExp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingExp),
      });
      if (!res.ok) throw new Error('Failed to save milestone');
      setEditingExp(null);
      await refreshAll();
      showToast(true, `Saved "${editingExp.role}".`);
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const requestDeleteExperience = (exp: ExperienceRecord) => {
    setConfirmState({
      title: 'Delete milestone?',
      description: `Remove "${exp.role} at ${exp.company}" from your timeline?`,
      confirmLabel: 'Delete milestone',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/experiences/${exp.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete milestone');
        await refreshAll();
        showToast(true, 'Timeline milestone deleted.');
      },
    });
  };

  // Projects CRUD
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          number: newProject.number,
          title: newProject.title,
          subtitle: newProject.subtitle,
          category: newProject.category,
          year: newProject.year,
          role: newProject.role,
          liveUrl: newProject.liveUrl,
          repositoryUrl: newProject.repositoryUrl,
          status: newProject.status,
          isFeatured: newProject.isFeatured,
          summary: newProject.summary,
          stack: newProject.stack
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          resultsNote: newProject.resultsNote || 'Shipped to production.',
          sortOrder: data.projects.length + 1,
        }),
      });
      if (!res.ok) throw new Error('Failed to create project');
      setNewProject({
        number: `No. 0${data.projects.length + 2}`,
        title: '',
        subtitle: '',
        category: 'Full-Stack',
        year: '2026',
        role: 'Full-Stack Developer',
        liveUrl: '',
        repositoryUrl: '',
        status: 'published',
        isFeatured: false,
        summary: '',
        stack: 'React.js, Node.js, PostgreSQL',
        resultsNote: '',
      });
      setProjectDrawerOpen(false);
      await refreshAll();
      showToast(true, 'New project created.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Failed to create project.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEditedProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/projects/${editingProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProject),
      });
      if (!res.ok) throw new Error('Failed to save project');
      setEditingProject(null);
      await refreshAll();
      showToast(true, `Updated "${editingProject.title}".`);
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleProjectPublish = async (project: ProjectRecord) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...project, published: !project.published }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await refreshAll();
      showToast(
        true,
        `${project.title} is now ${!project.published ? 'Published' : 'Draft'}.`
      );
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusy(false);
    }
  };

  const requestDeleteProject = (project: ProjectRecord) => {
    setConfirmState({
      title: 'Delete project?',
      description: `Permanently delete "${project.title}" (${project.number})?`,
      confirmLabel: 'Delete project',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/projects/${project.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete project');
        await refreshAll();
        showToast(true, `Deleted "${project.title}".`);
      },
    });
  };

  // Messages CRUD
  const handleMessageStatus = async (
    id: number,
    status: 'unread' | 'read' | 'archived'
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update message');
      await refreshAll();
      showToast(true, `Message marked as ${status}.`);
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const requestDeleteMessage = (msg: ContactMessageRecord) => {
    setConfirmState({
      title: 'Delete message?',
      description: `Delete message from ${msg.senderName} (${msg.senderEmail})?`,
      confirmLabel: 'Delete message',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/messages/${msg.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete message');
        if (selectedMsgId === msg.id) setSelectedMsgId(null);
        await refreshAll();
        showToast(true, 'Message deleted.');
      },
    });
  };

  // Security
  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: accountName,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string; user?: AdminUser };
      if (!res.ok) throw new Error(json.error || 'Account update failed');
      if (json.user) setUser(json.user);
      setCurrentPassword('');
      setNewPassword('');
      showToast(true, 'Admin account settings updated.');
    } catch (err) {
      showToast(false, err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const unreadCount = data.messages.filter((m) => m.status === 'unread').length;
  const publishedProjectsCount = data.projects.filter((p) => p.published).length;

  const filteredSkills = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    if (!q) return data.skills;
    return data.skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [data.skills, skillQuery]);

  const filteredProjects = useMemo(() => {
    const q = projectQuery.trim().toLowerCase();
    return data.projects.filter((p) => {
      if (projectFilter === 'published' && !p.published) return false;
      if (projectFilter === 'draft' && p.published) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q)
      );
    });
  }, [data.projects, projectFilter, projectQuery]);

  const filteredMessages = useMemo(() => {
    if (msgFilter === 'all') return data.messages;
    return data.messages.filter((m) => m.status === msgFilter);
  }, [data.messages, msgFilter]);

  const activeMessage =
    filteredMessages.find((m) => m.id === selectedMsgId) ||
    filteredMessages[0] ||
    null;

  const activeTabLabel =
    TAB_META.find((t) => t.id === activeTab)?.label ?? 'Dashboard';

  return (
    <div className="admin-shell">
      <div
        className="admin-mobile-backdrop"
        data-open={mobileMenuOpen}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Sidebar */}
      <aside className="admin-sidebar" data-open={mobileMenuOpen}>
        <div className="admin-sidebar__top">
          <div className="admin-sidebar__logo">
            <div className="admin-brand-badge">
              {(data.settings.initials || 'S').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="admin-sidebar__sitename">
                {data.settings.name || 'Portfolio Studio'}
              </div>
              <div className="admin-sidebar__sub">Admin System</div>
            </div>
          </div>

          <div className="admin-nav-group">
            <div className="admin-nav-group__label">Portfolio</div>
            {TAB_META.filter((t) => t.group === 'content').map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="admin-nav-link"
                style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer' }}
                data-active={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
              >
                <span className="admin-nav-link__left">
                  <span className="admin-nav-link__text">{tab.label}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="admin-nav-group">
            <div className="admin-nav-group__label">Operations</div>
            {TAB_META.filter((t) => t.group === 'system').map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="admin-nav-link"
                style={{ width: '100%', border: 'none', background: 'transparent', cursor: 'pointer' }}
                data-active={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
              >
                <span className="admin-nav-link__left">
                  <span className="admin-nav-link__text">{tab.label}</span>
                </span>
                {tab.id === 'messages' && unreadCount > 0 && (
                  <span className="admin-nav-badge">{unreadCount}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__user" title={user.email}>
            {user.name} · {user.email}
          </div>
          <a href="/" className="admin-button admin-button--sm">
            View Live Portfolio ↗
          </a>
          <button
            type="button"
            className="admin-button admin-button--sm"
            onClick={handleSignOut}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-button admin-button--sm admin-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              Menu
            </button>
            <span className="admin-breadcrumb">
              Admin / <strong style={{ color: 'var(--admin-text)' }}>{activeTabLabel}</strong>
            </span>
          </div>

          <div className="admin-topbar__right">
            <button
              type="button"
              className="admin-button admin-button--sm"
              onClick={() => refreshAll()}
              disabled={busy}
            >
              Refresh Data
            </button>
            <button
              type="button"
              className="admin-button admin-button--sm admin-button--primary"
              onClick={() => {
                setActiveTab('projects');
                setProjectDrawerOpen(true);
              }}
            >
              + New Project
            </button>
          </div>
        </header>

        <main className="admin-content">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="admin-stack-lg">
              <div className="admin-row-between">
                <div>
                  <h1 className="admin-page-title">Welcome back, {user.name}</h1>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Manage every section of your portfolio from one unified studio.
                  </p>
                </div>
              </div>

              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Projects</span>
                  <span className="admin-kpi-value">{data.projects.length}</span>
                  <span className="admin-kpi-sub">
                    {publishedProjectsCount} published · {data.projects.length - publishedProjectsCount} drafts
                  </span>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Technical Skills</span>
                  <span className="admin-kpi-value">{data.skills.length}</span>
                  <span className="admin-kpi-sub">Instruments &amp; tools</span>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Experience</span>
                  <span className="admin-kpi-value">{data.experiences.length}</span>
                  <span className="admin-kpi-sub">Career milestones</span>
                </div>
                <div className="admin-kpi-card">
                  <span className="admin-kpi-label">Inbox</span>
                  <span className="admin-kpi-value">{unreadCount}</span>
                  <span className="admin-kpi-sub">
                    {data.messages.length} total messages
                  </span>
                </div>
              </div>

              <div className="admin-two-col">
                <div className="admin-card admin-stack-md">
                  <div className="admin-row-between">
                    <h2 className="admin-section-title">Recent Projects</h2>
                    <button
                      type="button"
                      className="admin-button admin-button--sm"
                      onClick={() => setActiveTab('projects')}
                    >
                      Manage all
                    </button>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Project</th>
                          <th>Year</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.projects.slice(0, 5).map((p) => (
                          <tr key={p.id}>
                            <td>
                              <div style={{ fontWeight: 500 }}>{p.title}</div>
                              <div className="admin-helper">{p.role}</div>
                            </td>
                            <td className="admin-tabular">{p.year}</td>
                            <td>
                              <span
                                className={`admin-badge ${
                                  p.published ? 'admin-badge--published' : 'admin-badge--draft'
                                }`}
                              >
                                {p.published ? 'Published' : 'Draft'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="admin-card admin-stack-md">
                  <div className="admin-row-between">
                    <h2 className="admin-section-title">Quick Actions</h2>
                  </div>
                  <div className="admin-form-stack">
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => {
                        setActiveTab('projects');
                        setProjectDrawerOpen(true);
                      }}
                    >
                      + Add New Project
                    </button>
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => {
                        setActiveTab('skills');
                        setSkillDrawerOpen(true);
                      }}
                    >
                      + Add Technical Skill
                    </button>
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => {
                        setActiveTab('experience');
                        setExpDrawerOpen(true);
                      }}
                    >
                      + Add Experience Milestone
                    </button>
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() => setActiveTab('messages')}
                    >
                      Open Contact Inbox ({unreadCount} unread)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="admin-form-container admin-stack-lg">
              <div>
                <h1 className="admin-page-title">Hero &amp; Profile</h1>
                <p className="admin-helper" style={{ marginTop: 4 }}>
                  Update your cover identity, monogram stamp, role, and tagline.
                </p>
              </div>

              <form className="admin-card admin-form-stack" onSubmit={handleSaveProfile}>
                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span className="admin-label">Display Name</span>
                    <input
                      className="admin-input"
                      value={data.settings.name}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, name: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Preloader Initials</span>
                    <input
                      className="admin-input"
                      value={data.settings.initials}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, initials: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Monogram Stamp</span>
                    <input
                      className="admin-input"
                      value={data.settings.monogramLabel}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, monogramLabel: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Location / Edition</span>
                    <input
                      className="admin-input"
                      value={data.settings.location}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, location: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span className="admin-label">Role / Title</span>
                  <input
                    className="admin-input"
                    value={data.settings.role}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, role: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Hero Tagline</span>
                  <textarea
                    rows={3}
                    className="admin-textarea"
                    value={data.settings.tagline}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, tagline: e.target.value },
                      })
                    }
                  />
                </label>

                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span className="admin-label">Portrait Caption</span>
                    <input
                      className="admin-input"
                      value={data.settings.portraitNote}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, portraitNote: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Figure Study Measurement</span>
                    <input
                      className="admin-input"
                      value={data.settings.figureHeightCm}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, figureHeightCm: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span className="admin-label">Contact Email</span>
                    <input
                      type="email"
                      className="admin-input"
                      value={data.settings.email}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, email: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Phone Number</span>
                    <input
                      className="admin-input"
                      value={data.settings.phone}
                      onChange={(e) =>
                        setData({
                          ...data,
                          settings: { ...data.settings, phone: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span className="admin-label">Availability Status</span>
                  <input
                    className="admin-input"
                    value={data.settings.availability}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, availability: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">About Bio</span>
                  <textarea
                    rows={4}
                    className="admin-textarea"
                    value={data.settings.aboutText}
                    onChange={(e) =>
                      setData({
                        ...data,
                        settings: { ...data.settings, aboutText: e.target.value },
                      })
                    }
                  />
                </label>

                <div className="admin-sticky-bar">
                  <span className="admin-helper">Changes sync directly to the live site.</span>
                  <button
                    type="submit"
                    className="admin-button admin-button--primary"
                    disabled={busy}
                  >
                    {busy ? 'Saving...' : 'Save Cover Settings'}
                  </button>
                </div>
              </form>

              {/* Social Links Manager (GitHub, LinkedIn, etc.) */}
              <div className="admin-card admin-form-stack">
                <div>
                  <h2 style={{ fontSize: '1.05rem', margin: 0 }}>GitHub &amp; LinkedIn Links</h2>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Store, update, or delete your GitHub, LinkedIn, and profile URLs shown on the portfolio.
                  </p>
                </div>

                <form
                  onSubmit={handleAddSocialLink}
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, alignItems: 'end' }}
                >
                  <label className="admin-field">
                    <span className="admin-label">Platform</span>
                    <select
                      className="admin-input"
                      value={newSocial.platform}
                      onChange={(e) =>
                        setNewSocial((prev) => ({
                          ...prev,
                          platform: e.target.value,
                          label: e.target.value,
                        }))
                      }
                    >
                      <option value="GitHub">GitHub</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Website">Website</option>
                    </select>
                  </label>
                  <label className="admin-field" style={{ gridColumn: 'span 2' }}>
                    <span className="admin-label">URL</span>
                    <input
                      type="url"
                      className="admin-input"
                      placeholder="https://github.com/your-username"
                      value={newSocial.url}
                      onChange={(e) =>
                        setNewSocial((prev) => ({ ...prev, url: e.target.value }))
                      }
                      required
                    />
                  </label>
                  <button type="submit" className="admin-button admin-button--primary" disabled={busy}>
                    + Save Link
                  </button>
                </form>

                {data.socialLinks.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {data.socialLinks.map((link) => (
                      <div
                        key={link.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '120px 1fr auto auto',
                          gap: 8,
                          alignItems: 'center',
                          padding: 10,
                          border: '1px solid var(--admin-border, #d8d2c7)',
                          borderRadius: 6,
                        }}
                      >
                        <strong style={{ fontSize: '0.88rem' }}>{link.platform}</strong>
                        <input
                          type="url"
                          className="admin-input"
                          value={link.url}
                          onChange={(e) =>
                            setData((prev) => ({
                              ...prev,
                              socialLinks: prev.socialLinks.map((item) =>
                                item.id === link.id ? { ...item, url: e.target.value } : item
                              ),
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="admin-button"
                          disabled={busy}
                          onClick={() => handleUpdateSocialLink(link)}
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          className="admin-button"
                          disabled={busy}
                          onClick={() => handleDeleteSocialLink(link.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Resume / CV Upload Manager */}
              <div className="admin-card admin-form-stack">
                <div>
                  <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Resume / CV Upload</h2>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Upload your CV (PDF or DOCX up to 4 MB). The active resume powers the &ldquo;Download CV&rdquo; button on your portfolio.
                  </p>
                </div>

                <form
                  onSubmit={handleUploadResume}
                  style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, alignItems: 'end' }}
                >
                  <label className="admin-field">
                    <span className="admin-label">Title</span>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g. Full-Stack Developer CV"
                      value={resumeTitle}
                      onChange={(e) => setResumeTitle(e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Version</span>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g. v2026.1"
                      value={resumeVersion}
                      onChange={(e) => setResumeVersion(e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Resume File (PDF or DOCX)</span>
                    <input
                      type="file"
                      accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="admin-input"
                      onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  <button type="submit" className="admin-button admin-button--primary" disabled={busy}>
                    {busy ? 'Uploading...' : 'Upload CV'}
                  </button>
                </form>

                {data.resumes.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {data.resumes.map((rv) => (
                      <div
                        key={rv.id}
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          padding: 10,
                          border: '1px solid var(--admin-border, #d8d2c7)',
                          borderRadius: 6,
                        }}
                      >
                        <div>
                          <strong>{rv.title}</strong>{' '}
                          {rv.versionLabel && <span className="admin-helper">({rv.versionLabel})</span>}
                          <div className="admin-helper">
                            {rv.originalName} · {Math.max(1, Math.round(rv.fileSize / 1024))} KB · {rv.downloadCount} downloads
                            {rv.isActive ? ' · ACTIVE' : ''}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {!rv.isActive && (
                            <button
                              type="button"
                              className="admin-button"
                              disabled={busy}
                              onClick={() => handleActivateResume(rv.id)}
                            >
                              Set Active
                            </button>
                          )}
                          <a
                            href="/api/resume"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-button"
                          >
                            Download
                          </a>
                          <button
                            type="button"
                            className="admin-button"
                            disabled={busy}
                            onClick={() => handleDeleteResume(rv.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABOUT & SERVICES */}
          {activeTab === 'about' && (
            <div className="admin-form-container admin-stack-lg">
              <div>
                <h1 className="admin-page-title">About, Education &amp; Contact</h1>
                <p className="admin-helper" style={{ marginTop: 4 }}>
                  Manage your About narrative, Education qualifications, and Contact section copy using structured fields.
                </p>
              </div>

              <form className="admin-form-stack" onSubmit={handleSaveAboutAndNotes}>
                {/* Section 1: About Header */}
                <div className="admin-card admin-form-stack">
                  <h2 style={{ fontSize: '1.05rem', margin: 0 }}>About Section</h2>
                  <label className="admin-field">
                    <span className="admin-label">Heading</span>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g. Building practical web apps and applied NLP tools"
                      value={aboutHeading}
                      onChange={(e) => setAboutHeading(e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Subheading</span>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="e.g. First-person background, academic path, and target role"
                      value={aboutSubheading}
                      onChange={(e) => setAboutSubheading(e.target.value)}
                    />
                  </label>
                </div>

                {/* Section 2: About Paragraphs */}
                <div className="admin-card admin-form-stack">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <h2 style={{ fontSize: '1.05rem', margin: 0 }}>About Paragraphs</h2>
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() =>
                        setAboutParagraphs((prev) => [
                          ...prev,
                          { lead: '', highlight: '', tail: '', marginNote: '' },
                        ])
                      }
                    >
                      + Add Paragraph
                    </button>
                  </div>

                  {aboutParagraphs.length === 0 && (
                    <p className="admin-helper">No paragraphs yet. Click &ldquo;+ Add Paragraph&rdquo; to add one.</p>
                  )}

                  {aboutParagraphs.map((para, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: 14,
                        border: '1px solid var(--admin-border, #d8d2c7)',
                        borderRadius: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.85rem' }}>Paragraph #{idx + 1}</strong>
                        <button
                          type="button"
                          className="admin-button"
                          onClick={() =>
                            setAboutParagraphs((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </button>
                      </div>
                      <label className="admin-field">
                        <span className="admin-label">Lead Text</span>
                        <input
                          type="text"
                          className="admin-input"
                          placeholder="I am a BEng (Hons) Software Engineering student at "
                          value={para.lead}
                          onChange={(e) =>
                            setAboutParagraphs((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, lead: e.target.value } : item))
                            )
                          }
                        />
                      </label>
                      <label className="admin-field">
                        <span className="admin-label">Highlighted Phrase</span>
                        <input
                          type="text"
                          className="admin-input"
                          placeholder="ESOFT Metro Campus, Batticaloa"
                          value={para.highlight}
                          onChange={(e) =>
                            setAboutParagraphs((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, highlight: e.target.value } : item
                              )
                            )
                          }
                        />
                      </label>
                      <label className="admin-field">
                        <span className="admin-label">Tail Text</span>
                        <input
                          type="text"
                          className="admin-input"
                          placeholder=", focused on writing clean, maintainable software."
                          value={para.tail}
                          onChange={(e) =>
                            setAboutParagraphs((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, tail: e.target.value } : item))
                            )
                          }
                        />
                      </label>
                      <label className="admin-field">
                        <span className="admin-label">Margin Note</span>
                        <input
                          type="text"
                          className="admin-input"
                          placeholder="BEng (Hons) · 2026 – Present"
                          value={para.marginNote}
                          onChange={(e) =>
                            setAboutParagraphs((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, marginNote: e.target.value } : item
                              )
                            )
                          }
                        />
                      </label>
                    </div>
                  ))}
                </div>

                {/* Section 3: Education */}
                <div className="admin-card admin-form-stack">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Education Qualifications</h2>
                    <button
                      type="button"
                      className="admin-button"
                      onClick={() =>
                        setEducationList((prev) => [
                          ...prev,
                          {
                            period: '',
                            qualification: '',
                            institution: 'ESOFT Metro Campus',
                            location: 'Batticaloa, Sri Lanka',
                            summary: '',
                          },
                        ])
                      }
                    >
                      + Add Qualification
                    </button>
                  </div>

                  {educationList.length === 0 && (
                    <p className="admin-helper">No education entries yet. Click &ldquo;+ Add Qualification&rdquo; to add one.</p>
                  )}

                  {educationList.map((edu, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: 14,
                        border: '1px solid var(--admin-border, #d8d2c7)',
                        borderRadius: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.85rem' }}>Qualification #{idx + 1}</strong>
                        <button
                          type="button"
                          className="admin-button"
                          onClick={() =>
                            setEducationList((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          Remove
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                        <label className="admin-field">
                          <span className="admin-label">Period</span>
                          <input
                            type="text"
                            className="admin-input"
                            placeholder="2026 – Present"
                            value={edu.period}
                            onChange={(e) =>
                              setEducationList((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, period: e.target.value } : item))
                              )
                            }
                          />
                        </label>
                        <label className="admin-field">
                          <span className="admin-label">Qualification</span>
                          <input
                            type="text"
                            className="admin-input"
                            placeholder="BEng (Hons) Software Engineering"
                            value={edu.qualification}
                            onChange={(e) =>
                              setEducationList((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, qualification: e.target.value } : item
                                )
                              )
                            }
                          />
                        </label>
                        <label className="admin-field">
                          <span className="admin-label">Institution</span>
                          <input
                            type="text"
                            className="admin-input"
                            placeholder="ESOFT Metro Campus"
                            value={edu.institution}
                            onChange={(e) =>
                              setEducationList((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, institution: e.target.value } : item
                                )
                              )
                            }
                          />
                        </label>
                        <label className="admin-field">
                          <span className="admin-label">Location</span>
                          <input
                            type="text"
                            className="admin-input"
                            placeholder="Batticaloa, Sri Lanka"
                            value={edu.location}
                            onChange={(e) =>
                              setEducationList((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, location: e.target.value } : item
                                )
                              )
                            }
                          />
                        </label>
                      </div>
                      <label className="admin-field">
                        <span className="admin-label">Summary</span>
                        <textarea
                          rows={2}
                          className="admin-textarea"
                          placeholder="Key focus areas or coursework..."
                          value={edu.summary}
                          onChange={(e) =>
                            setEducationList((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, summary: e.target.value } : item))
                            )
                          }
                        />
                      </label>
                    </div>
                  ))}
                </div>

                {/* Section 4: Contact Section Copy */}
                <div className="admin-card admin-form-stack">
                  <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Contact Section Copy</h2>
                  <label className="admin-field">
                    <span className="admin-label">Contact Heading</span>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Get in Touch"
                      value={contactHeading}
                      onChange={(e) => setContactHeading(e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Contact Subheading</span>
                    <textarea
                      rows={2}
                      className="admin-textarea"
                      placeholder="Short invitation for recruiters or hiring managers..."
                      value={contactSubheading}
                      onChange={(e) => setContactSubheading(e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-label">Availability Status</span>
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Open to entry-level developer positions"
                      value={data.settings.availability}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, availability: e.target.value },
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="admin-sticky-bar">
                  <span className="admin-helper">Saved directly into relational PostgreSQL tables.</span>
                  <button
                    type="submit"
                    className="admin-button admin-button--primary"
                    disabled={busy}
                  >
                    {busy ? 'Saving...' : 'Save About & Education'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SKILLS */}
          {activeTab === 'skills' && (
            <div className="admin-stack-lg">
              <div className="admin-toolbar">
                <div>
                  <h1 className="admin-page-title">Technical Stack ({data.skills.length})</h1>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Manage your skills, instruments, and technology tags.
                  </p>
                </div>
                <div className="admin-toolbar__group">
                  <input
                    type="search"
                    className="admin-search-input"
                    placeholder="Search skills or tags..."
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                  />
                  <button
                    type="button"
                    className="admin-button admin-button--primary"
                    onClick={() => setSkillDrawerOpen(true)}
                  >
                    + Add Skill
                  </button>
                </div>
              </div>

              {filteredSkills.length === 0 ? (
                <div className="admin-empty-state">
                  No matching skills found.
                </div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Skill</th>
                        <th>Instrument</th>
                        <th>Experience</th>
                        <th>Tags</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSkills.map((skill) => (
                        <tr key={skill.id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{skill.name}</div>
                            <div className="admin-helper">{skill.category}</div>
                          </td>
                          <td>
                            <span className="admin-badge admin-badge--read">
                              {skill.toolKind}
                            </span>
                          </td>
                          <td className="admin-tabular">{skill.years}</td>
                          <td>
                            <div className="admin-row-actions">
                              {skill.tags.slice(0, 4).map((t) => (
                                <span key={t} className="admin-tag-chip">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="admin-row-actions" style={{ justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                className="admin-button admin-button--sm"
                                onClick={() => setEditingSkill(skill)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-button admin-button--sm admin-button--danger"
                                onClick={() => requestDeleteSkill(skill)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* EXPERIENCE */}
          {activeTab === 'experience' && (
            <div className="admin-stack-lg">
              <div className="admin-toolbar">
                <div>
                  <h1 className="admin-page-title">Experience Timeline ({data.experiences.length})</h1>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Manage career roles, periods, and engineering highlights.
                  </p>
                </div>
                <button
                  type="button"
                  className="admin-button admin-button--primary"
                  onClick={() => setExpDrawerOpen(true)}
                >
                  + Add Milestone
                </button>
              </div>

              {data.experiences.length === 0 ? (
                <div className="admin-empty-state">No timeline milestones yet.</div>
              ) : (
                <div className="admin-stack-md">
                  {data.experiences.map((exp) => (
                    <div key={exp.id} className="admin-card admin-card--interactive admin-stack-md">
                      <div className="admin-row-between">
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 600 }}>
                            {exp.role} · <span style={{ color: 'var(--admin-accent)' }}>{exp.company}</span>
                          </div>
                          <div className="admin-helper">
                            {exp.period} · {exp.location}
                          </div>
                        </div>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-button admin-button--sm"
                            onClick={() => setEditingExp(exp)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-button admin-button--sm admin-button--danger"
                            onClick={() => requestDeleteExperience(exp)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p style={{ margin: 0, color: 'var(--admin-text-muted)' }}>{exp.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROJECTS */}
          {activeTab === 'projects' && (
            <div className="admin-stack-lg">
              <div className="admin-toolbar">
                <div>
                  <h1 className="admin-page-title">Projects ({data.projects.length})</h1>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Publish, draft, edit, or organize portfolio case studies.
                  </p>
                </div>
                <div className="admin-toolbar__group">
                  <div className="admin-segmented">
                    {(['all', 'published', 'draft'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        data-active={projectFilter === f}
                        onClick={() => setProjectFilter(f)}
                      >
                        {f === 'all' ? 'All' : f === 'published' ? 'Published' : 'Drafts'}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    className="admin-search-input"
                    placeholder="Search projects..."
                    value={projectQuery}
                    onChange={(e) => setProjectQuery(e.target.value)}
                  />
                  <button
                    type="button"
                    className="admin-button admin-button--primary"
                    onClick={() => setProjectDrawerOpen(true)}
                  >
                    + New Project
                  </button>
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="admin-empty-state">No projects match this filter.</div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>No.</th>
                        <th>Title &amp; Role</th>
                        <th>Year</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProjects.map((proj) => (
                        <tr key={proj.id}>
                          <td className="admin-mono">{proj.number}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span
                                style={{
                                  width: 12,
                                  height: 12,
                                  borderRadius: '50%',
                                  background: proj.palette.primary,
                                  flexShrink: 0,
                                }}
                              />
                              <div>
                                <div style={{ fontWeight: 600 }}>{proj.title}</div>
                                <div className="admin-helper">{proj.subtitle}</div>
                              </div>
                            </div>
                          </td>
                          <td className="admin-tabular">{proj.year}</td>
                          <td>
                            <span
                              className={`admin-badge ${
                                proj.published ? 'admin-badge--published' : 'admin-badge--draft'
                              }`}
                            >
                              {proj.published ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="admin-row-actions" style={{ justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                className="admin-button admin-button--sm"
                                onClick={() => handleToggleProjectPublish(proj)}
                              >
                                {proj.published ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                type="button"
                                className="admin-button admin-button--sm"
                                onClick={() => setEditingProject(proj)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="admin-button admin-button--sm admin-button--danger"
                                onClick={() => requestDeleteProject(proj)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* CONTACT INBOX */}
          {activeTab === 'messages' && (
            <div className="admin-stack-lg">
              <div className="admin-toolbar">
                <div>
                  <h1 className="admin-page-title">Contact Inbox ({data.messages.length})</h1>
                  <p className="admin-helper" style={{ marginTop: 4 }}>
                    Read, triage, reply to, or archive visitor inquiries.
                  </p>
                </div>
                <div className="admin-segmented">
                  {(['all', 'unread', 'read', 'archived'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      data-active={msgFilter === f}
                      onClick={() => setMsgFilter(f)}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMessages.length === 0 ? (
                <div className="admin-empty-state">
                  No messages in this folder.
                </div>
              ) : (
                <div className="admin-messages-split">
                  <div className="admin-msg-list">
                    {filteredMessages.map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        className="admin-msg-item"
                        data-active={activeMessage?.id === msg.id}
                        onClick={() => setSelectedMsgId(msg.id)}
                      >
                        <div className="admin-row-between">
                          <strong style={{ fontSize: 14 }}>{msg.senderName}</strong>
                          <span
                            className={`admin-badge ${
                              msg.status === 'unread'
                                ? 'admin-badge--unread'
                                : 'admin-badge--read'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <span className="admin-helper" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {msg.senderEmail}
                        </span>
                        <span className="admin-helper" style={{ fontSize: 12 }}>
                          {new Date(msg.createdAt).toLocaleDateString()}
                        </span>
                      </button>
                    ))}
                  </div>

                  {activeMessage && (
                    <div className="admin-msg-reader">
                      <div className="admin-stack-md">
                        <div className="admin-row-between">
                          <div>
                            <h2 className="admin-section-title">{activeMessage.senderName}</h2>
                            <div className="admin-helper">
                              {activeMessage.senderEmail} ·{' '}
                              {new Date(activeMessage.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <span
                            className={`admin-badge ${
                              activeMessage.status === 'unread'
                                ? 'admin-badge--unread'
                                : 'admin-badge--read'
                            }`}
                          >
                            {activeMessage.status}
                          </span>
                        </div>

                        <div className="admin-msg-body">{activeMessage.message}</div>
                      </div>

                      <div className="admin-row-actions">
                        <a
                          href={`mailto:${activeMessage.senderEmail}?subject=Re: Portfolio Inquiry`}
                          className="admin-button admin-button--primary"
                        >
                          Reply via Email ↗
                        </a>
                        {activeMessage.status !== 'read' && (
                          <button
                            type="button"
                            className="admin-button"
                            onClick={() => handleMessageStatus(activeMessage.id, 'read')}
                          >
                            Mark Read
                          </button>
                        )}
                        {activeMessage.status !== 'unread' && (
                          <button
                            type="button"
                            className="admin-button"
                            onClick={() => handleMessageStatus(activeMessage.id, 'unread')}
                          >
                            Mark Unread
                          </button>
                        )}
                        {activeMessage.status !== 'archived' && (
                          <button
                            type="button"
                            className="admin-button"
                            onClick={() => handleMessageStatus(activeMessage.id, 'archived')}
                          >
                            Archive
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-button admin-button--danger"
                          onClick={() => requestDeleteMessage(activeMessage)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SECURITY */}
          {activeTab === 'security' && (
            <div className="admin-form-container admin-stack-lg">
              <div>
                <h1 className="admin-page-title">Account &amp; Security</h1>
                <p className="admin-helper" style={{ marginTop: 4 }}>
                  Update your administrator display name or rotate your login password.
                </p>
              </div>

              <form className="admin-card admin-form-stack" onSubmit={handleUpdateAccount}>
                <label className="admin-field">
                  <span className="admin-label">Admin Display Name</span>
                  <input
                    className="admin-input"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">Current Password</span>
                  <input
                    type="password"
                    className="admin-input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Required only if changing password"
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">New Password (min 8 chars)</span>
                  <input
                    type="password"
                    className="admin-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                  />
                </label>

                <div>
                  <button
                    type="submit"
                    className="admin-button admin-button--primary"
                    disabled={busy}
                  >
                    {busy ? 'Updating...' : 'Update Credentials'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* ADD SKILL DRAWER */}
      {skillDrawerOpen && (
        <div className="admin-drawer-backdrop" onClick={() => setSkillDrawerOpen(false)}>
          <form
            className="admin-drawer"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddSkill}
          >
            <div className="admin-row-between">
              <h2 className="admin-section-title">New Technical Skill</h2>
              <button
                type="button"
                className="admin-button admin-button--sm"
                onClick={() => setSkillDrawerOpen(false)}
              >
                Close
              </button>
            </div>

            <label className="admin-field">
              <span className="admin-label">Skill Name</span>
              <input
                className="admin-input"
                required
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Category</span>
              <input
                className="admin-input"
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
              />
            </label>
            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Instrument</span>
                <select
                  className="admin-select"
                  value={newSkill.toolKind}
                  onChange={(e) => setNewSkill({ ...newSkill, toolKind: e.target.value })}
                >
                  <option value="compass">Compass</option>
                  <option value="protractor">Protractor</option>
                  <option value="ruler">Steel Ruler</option>
                  <option value="fineliner">Fineliner</option>
                  <option value="caliper">Caliper</option>
                  <option value="plumb">Plumb Bob</option>
                </select>
              </label>
              <label className="admin-field">
                <span className="admin-label">Years Experience</span>
                <input
                  className="admin-input"
                  value={newSkill.yearsExperience}
                  onChange={(e) => setNewSkill({ ...newSkill, yearsExperience: e.target.value })}
                />
              </label>
            </div>
            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Skill Type</span>
                <select
                  className="admin-select"
                  value={newSkill.skillType}
                  onChange={(e) =>
                    setNewSkill({
                      ...newSkill,
                      skillType: e.target.value as 'technical' | 'soft' | 'tool',
                    })
                  }
                >
                  <option value="technical">Technical</option>
                  <option value="soft">Soft Skill</option>
                  <option value="tool">Tool</option>
                </select>
              </label>
              <label className="admin-field">
                <span className="admin-label">Proficiency (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="admin-input"
                  value={newSkill.proficiency}
                  onChange={(e) =>
                    setNewSkill({ ...newSkill, proficiency: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            <label className="admin-field">
              <span className="admin-label">Tags (comma separated)</span>
              <input
                className="admin-input"
                value={newSkill.tags}
                onChange={(e) => setNewSkill({ ...newSkill, tags: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Sticky Note</span>
              <textarea
                rows={3}
                className="admin-textarea"
                value={newSkill.stickyNote}
                onChange={(e) => setNewSkill({ ...newSkill, stickyNote: e.target.value })}
              />
            </label>

            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={busy}
            >
              {busy ? 'Adding...' : 'Create Skill'}
            </button>
          </form>
        </div>
      )}

      {/* EDIT SKILL DRAWER */}
      {editingSkill && (
        <div className="admin-drawer-backdrop" onClick={() => setEditingSkill(null)}>
          <form
            className="admin-drawer"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditedSkill}
          >
            <div className="admin-row-between">
              <h2 className="admin-section-title">Edit Skill</h2>
              <button
                type="button"
                className="admin-button admin-button--sm"
                onClick={() => setEditingSkill(null)}
              >
                Close
              </button>
            </div>

            <label className="admin-field">
              <span className="admin-label">Skill Name</span>
              <input
                className="admin-input"
                required
                value={editingSkill.name}
                onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Category</span>
              <input
                className="admin-input"
                value={editingSkill.category}
                onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Years Experience</span>
              <input
                className="admin-input"
                value={editingSkill.years}
                onChange={(e) => setEditingSkill({ ...editingSkill, years: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Tags (comma separated)</span>
              <input
                className="admin-input"
                value={editingSkill.tags.join(', ')}
                onChange={(e) =>
                  setEditingSkill({
                    ...editingSkill,
                    tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                  })
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Sticky Note</span>
              <textarea
                rows={3}
                className="admin-textarea"
                value={editingSkill.stickyNote}
                onChange={(e) =>
                  setEditingSkill({ ...editingSkill, stickyNote: e.target.value })
                }
              />
            </label>

            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={busy}
            >
              {busy ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* ADD EXPERIENCE DRAWER */}
      {expDrawerOpen && (
        <div className="admin-drawer-backdrop" onClick={() => setExpDrawerOpen(false)}>
          <form
            className="admin-drawer"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddExperience}
          >
            <div className="admin-row-between">
              <h2 className="admin-section-title">New Experience Milestone</h2>
              <button
                type="button"
                className="admin-button admin-button--sm"
                onClick={() => setExpDrawerOpen(false)}
              >
                Close
              </button>
            </div>

            <label className="admin-field">
              <span className="admin-label">Role</span>
              <input
                className="admin-input"
                required
                value={newExp.role}
                onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Company</span>
              <input
                className="admin-input"
                required
                value={newExp.company}
                onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
              />
            </label>
            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Entry Type</span>
                <select
                  className="admin-select"
                  value={newExp.entryType}
                  onChange={(e) =>
                    setNewExp({
                      ...newExp,
                      entryType: e.target.value as 'work' | 'education' | 'certification' | 'volunteer',
                    })
                  }
                >
                  <option value="work">Work Experience</option>
                  <option value="education">Education</option>
                  <option value="certification">Certification</option>
                  <option value="volunteer">Volunteer</option>
                </select>
              </label>
              <label className="admin-field">
                <span className="admin-label">Location</span>
                <input
                  className="admin-input"
                  value={newExp.location}
                  onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                />
              </label>
            </div>
            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Start Date</span>
                <input
                  type="date"
                  className="admin-input"
                  value={newExp.startDate}
                  onChange={(e) => setNewExp({ ...newExp, startDate: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">End Date</span>
                <input
                  type="date"
                  className="admin-input"
                  disabled={newExp.isCurrent}
                  value={newExp.endDate}
                  onChange={(e) => setNewExp({ ...newExp, endDate: e.target.value })}
                />
              </label>
            </div>
            <label className="admin-login-remember">
              <input
                type="checkbox"
                checked={newExp.isCurrent}
                onChange={(e) => setNewExp({ ...newExp, isCurrent: e.target.checked })}
              />
              <span>Currently active / ongoing</span>
            </label>
            <label className="admin-field">
              <span className="admin-label">Summary</span>
              <textarea
                rows={3}
                className="admin-textarea"
                required
                value={newExp.summary}
                onChange={(e) => setNewExp({ ...newExp, summary: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Highlights (one per line)</span>
              <textarea
                rows={4}
                className="admin-textarea"
                value={newExp.highlights}
                onChange={(e) => setNewExp({ ...newExp, highlights: e.target.value })}
              />
            </label>

            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={busy}
            >
              {busy ? 'Adding...' : 'Create Milestone'}
            </button>
          </form>
        </div>
      )}

      {/* EDIT EXPERIENCE DRAWER */}
      {editingExp && (
        <div className="admin-drawer-backdrop" onClick={() => setEditingExp(null)}>
          <form
            className="admin-drawer"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditedExp}
          >
            <div className="admin-row-between">
              <h2 className="admin-section-title">Edit Milestone</h2>
              <button
                type="button"
                className="admin-button admin-button--sm"
                onClick={() => setEditingExp(null)}
              >
                Close
              </button>
            </div>

            <label className="admin-field">
              <span className="admin-label">Role</span>
              <input
                className="admin-input"
                required
                value={editingExp.role}
                onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Company</span>
              <input
                className="admin-input"
                required
                value={editingExp.company}
                onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
              />
            </label>
            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Period</span>
                <input
                  className="admin-input"
                  value={editingExp.period}
                  onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">Location</span>
                <input
                  className="admin-input"
                  value={editingExp.location}
                  onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                />
              </label>
            </div>
            <label className="admin-field">
              <span className="admin-label">Summary</span>
              <textarea
                rows={4}
                className="admin-textarea"
                required
                value={editingExp.summary}
                onChange={(e) => setEditingExp({ ...editingExp, summary: e.target.value })}
              />
            </label>

            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={busy}
            >
              {busy ? 'Saving...' : 'Save Milestone'}
            </button>
          </form>
        </div>
      )}

      {/* ADD PROJECT DRAWER */}
      {projectDrawerOpen && (
        <div className="admin-drawer-backdrop" onClick={() => setProjectDrawerOpen(false)}>
          <form
            className="admin-drawer"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddProject}
          >
            <div className="admin-row-between">
              <h2 className="admin-section-title">New Project</h2>
              <button
                type="button"
                className="admin-button admin-button--sm"
                onClick={() => setProjectDrawerOpen(false)}
              >
                Close
              </button>
            </div>

            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Number</span>
                <input
                  className="admin-input"
                  value={newProject.number}
                  onChange={(e) => setNewProject({ ...newProject, number: e.target.value })}
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">Year</span>
                <input
                  className="admin-input"
                  value={newProject.year}
                  onChange={(e) => setNewProject({ ...newProject, year: e.target.value })}
                />
              </label>
            </div>

            <label className="admin-field">
              <span className="admin-label">Title</span>
              <input
                className="admin-input"
                required
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Subtitle</span>
              <input
                className="admin-input"
                required
                value={newProject.subtitle}
                onChange={(e) => setNewProject({ ...newProject, subtitle: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Role</span>
              <input
                className="admin-input"
                value={newProject.role}
                onChange={(e) => setNewProject({ ...newProject, role: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Tech Stack (comma separated)</span>
              <input
                className="admin-input"
                value={newProject.stack}
                onChange={(e) => setNewProject({ ...newProject, stack: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Summary</span>
              <textarea
                rows={3}
                className="admin-textarea"
                required
                value={newProject.summary}
                onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
              />
            </label>

            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={busy}
            >
              {busy ? 'Creating...' : 'Create Project'}
            </button>
          </form>
        </div>
      )}

      {/* EDIT PROJECT DRAWER */}
      {editingProject && (
        <div className="admin-drawer-backdrop" onClick={() => setEditingProject(null)}>
          <form
            className="admin-drawer"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditedProject}
          >
            <div className="admin-row-between">
              <h2 className="admin-section-title">Edit Project</h2>
              <button
                type="button"
                className="admin-button admin-button--sm"
                onClick={() => setEditingProject(null)}
              >
                Close
              </button>
            </div>

            <div className="admin-grid-2">
              <label className="admin-field">
                <span className="admin-label">Number</span>
                <input
                  className="admin-input"
                  value={editingProject.number}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, number: e.target.value })
                  }
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">Year</span>
                <input
                  className="admin-input"
                  value={editingProject.year}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, year: e.target.value })
                  }
                />
              </label>
            </div>

            <label className="admin-field">
              <span className="admin-label">Title</span>
              <input
                className="admin-input"
                required
                value={editingProject.title}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, title: e.target.value })
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Subtitle</span>
              <input
                className="admin-input"
                required
                value={editingProject.subtitle}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, subtitle: e.target.value })
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Role</span>
              <input
                className="admin-input"
                value={editingProject.role}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, role: e.target.value })
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Tech Stack (comma separated)</span>
              <input
                className="admin-input"
                value={editingProject.stack.join(', ')}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    stack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
              />
            </label>
            <label className="admin-field">
              <span className="admin-label">Summary</span>
              <textarea
                rows={4}
                className="admin-textarea"
                required
                value={editingProject.summary}
                onChange={(e) =>
                  setEditingProject({ ...editingProject, summary: e.target.value })
                }
              />
            </label>

            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={busy}
            >
              {busy ? 'Saving...' : 'Save Project'}
            </button>
          </form>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmState && (
        <div className="admin-modal-backdrop" onClick={() => setConfirmState(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2 className="admin-section-title">{confirmState.title}</h2>
            <p className="admin-helper">{confirmState.description}</p>
            <div className="admin-row-actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="admin-button"
                onClick={() => setConfirmState(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-button admin-button--danger"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await confirmState.onConfirm();
                    setConfirmState(null);
                  } catch (err) {
                    showToast(false, err instanceof Error ? err.message : 'Action failed.');
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div
          className={`admin-toast ${
            toast.ok ? 'admin-toast--success' : 'admin-toast--error'
          }`}
          role="status"
        >
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};
