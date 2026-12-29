import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="admin-landing">
      <div className="admin-card admin-landing__card">
        <span className="admin-kicker">Next.js + PostgreSQL Backend</span>
        <h1 className="admin-title">Developer Portfolio CMS</h1>
        <p className="admin-subtitle">
          Backend API and authenticated portfolio management portal for your Software Engineer Portfolio.
        </p>

        <div className="admin-landing__actions">
          <Link href="/admin" className="admin-btn admin-btn--primary">
            Open /admin Portal →
          </Link>
          <a href="/api/health" className="admin-btn">
            Check DB Health
          </a>
          <a href="/api/portfolio" className="admin-btn">
            View Portfolio JSON
          </a>
        </div>
      </div>
    </main>
  );
}
