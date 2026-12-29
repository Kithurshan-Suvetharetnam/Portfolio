import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { getServerAdminSession } from '@/lib/auth-server';
import {
  getContactMessages,
  getPortfolioSnapshot,
} from '@/lib/portfolio-repo';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  try {
    const [portfolio, messages] = await Promise.all([
      getPortfolioSnapshot(true),
      getContactMessages(),
    ]);

    return (
      <AdminDashboardClient
        initialUser={{
          id: session.userId,
          email: session.email,
          name: session.name,
        }}
        initialData={{
          settings: portfolio.settings,
          skills: portfolio.skills,
          experiences: portfolio.experiences,
          projects: portfolio.projects,
          socialLinks: portfolio.socialLinks,
          resumes: portfolio.resumes,
          messages,
        }}
      />
    );
  } catch (error) {
    return (
      <main className="admin-landing">
        <div className="admin-card admin-landing__card">
          <span className="admin-kicker">PostgreSQL Connection Needed</span>
          <h1 className="admin-title">Database not reachable yet</h1>
          <p className="admin-subtitle">
            {error instanceof Error ? error.message : 'Unable to connect to PostgreSQL.'}
          </p>
          <div className="admin-seed-hint">
            1. Set <code>DATABASE_URL</code> in <code>portfolio-next/.env</code>
            <br />
            2. Create the database (e.g. <code>createdb sketchbook_portfolio</code>)
            <br />
            3. Run <code>npm run db:init</code> inside <code>portfolio-next</code>
          </div>
        </div>
      </main>
    );
  }
}
