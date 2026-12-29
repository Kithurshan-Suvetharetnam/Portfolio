'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface LoginSlide {
  id: string;
  quote: string;
  caption: string;
  artwork: React.ReactNode;
}

const SLIDES: LoginSlide[] = [
  {
    id: 'curate',
    quote: '“Curate, publish, and manage every case study.”',
    caption: 'Design Portfolio & Archive System',
    artwork: (
      <svg
        viewBox="0 0 420 260"
        className="admin-login-slide-svg"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="420" height="260" fill="#171a1c" />
        <path d="M0 70 C110 70 145 145 210 145 C275 145 310 75 420 75 L420 215 C310 215 265 160 210 160 C155 160 110 220 0 220 Z" fill="#9c4221" />
        <path d="M0 95 C95 95 140 160 210 160 C285 160 325 90 420 90 L420 185 C320 185 275 135 210 135 C145 135 100 180 0 180 Z" fill="#c05621" />
        <path d="M0 120 C85 120 135 170 210 170 C290 170 335 110 420 110 L420 150 C335 150 285 125 210 125 C135 125 85 155 0 155 Z" fill="#d69e2e" opacity="0.88" />
        <circle cx="315" cy="92" r="46" fill="#dd6b20" opacity="0.85" />
        <path d="M0 190 L110 145 L110 245 Z" fill="#b7791f" opacity="0.9" />
      </svg>
    ),
  },
  {
    id: 'craft',
    quote: '“Shape your story with precision and intent.”',
    caption: 'Projects, Skills & Experience Timeline',
    artwork: (
      <svg
        viewBox="0 0 420 260"
        className="admin-login-slide-svg"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="420" height="260" fill="#171a1c" />
        <circle cx="145" cy="130" r="88" fill="#1e3a2f" />
        <circle cx="265" cy="120" r="72" fill="#2f855a" opacity="0.78" />
        <path d="M40 210 Q160 85 260 155 T400 75" fill="none" stroke="#d69e2e" strokeWidth="3" />
        <rect x="210" y="68" width="120" height="120" rx="18" fill="#c05621" opacity="0.75" />
        <circle cx="270" cy="128" r="28" fill="#f6e05e" opacity="0.9" />
      </svg>
    ),
  },
  {
    id: 'inbox',
    quote: '“Every inquiry and collaboration, organized.”',
    caption: 'Direct Inbox & Studio Operations',
    artwork: (
      <svg
        viewBox="0 0 420 260"
        className="admin-login-slide-svg"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="420" height="260" fill="#171a1c" />
        <path d="M0 190 Q110 110 210 145 T420 95 L420 260 L0 260 Z" fill="#234e52" />
        <path d="M0 215 Q130 155 245 185 T420 145 L420 260 L0 260 Z" fill="#2c7a7b" opacity="0.85" />
        <circle cx="120" cy="95" r="38" fill="#d69e2e" opacity="0.9" />
        <circle cx="295" cy="85" r="52" fill="#9c4221" opacity="0.8" />
      </svg>
    ),
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberDevice }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Login failed. Please check your credentials.');
        setSubmitting(false);
        return;
      }

      router.replace('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Could not reach authentication server.');
      setSubmitting(false);
    }
  };

  const currentSlide = SLIDES[activeSlide];

  return (
    <main className="admin-login-shell">
      <div className="admin-login-card">
        {/* Left: Auto-Swiping Visual & Quote Panel */}
        <aside className="admin-login-visual-pane" aria-label="Studio highlights">
          <div className="admin-login-visual-top">
            <span className="admin-login-emblem" aria-hidden="true">
              S
            </span>
            <span className="admin-login-visual-kicker">
              STUDIO ARCHIVE • ADMINISTRATION
            </span>
          </div>

          <div className="admin-login-carousel">
            {SLIDES.map((slide, index) => (
              <div
                key={slide.id}
                className={`admin-login-slide ${
                  index === activeSlide ? 'is-active' : ''
                }`}
              >
                {slide.artwork}
              </div>
            ))}
          </div>

          <div className="admin-login-visual-bottom">
            <div key={currentSlide.id} className="admin-login-quote-wrap">
              <p className="admin-login-visual-quote">{currentSlide.quote}</p>
              <p className="admin-login-visual-caption">{currentSlide.caption}</p>
            </div>

            <div className="admin-login-visual-dots" role="tablist" aria-label="Slide navigation">
              {SLIDES.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeSlide}
                  aria-label={`Show slide ${index + 1}`}
                  className={`admin-login-dot ${
                    index === activeSlide ? 'is-active' : ''
                  }`}
                  onClick={() => setActiveSlide(index)}
                />
              ))}
            </div>
          </div>
        </aside>

        {/* Right: Sign-In Form Panel */}
        <section className="admin-login-form-pane">
          <div className="admin-login-form-inner">
            <div className="admin-login-header">
              <span className="admin-login-badge">ADMIN PORTAL</span>
              <h1 className="admin-login-title">Welcome back</h1>
              <p className="admin-login-subtitle">
                Sign in to your portfolio studio
              </p>
            </div>

            {error && (
              <div className="admin-login-alert" role="alert">
                {error}
              </div>
            )}

            <form className="admin-login-form" onSubmit={handleSubmit}>
              <label className="admin-login-field">
                <span className="admin-login-label">Admin Email</span>
                <div className="admin-login-input-wrap">
                  <span className="admin-login-icon-left" aria-hidden="true">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    id="admin-email"
                    type="email"
                    className="admin-login-input admin-login-input--with-icon"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    autoFocus
                    placeholder="name@studio.com"
                  />
                </div>
              </label>

              <label className="admin-login-field">
                <span className="admin-login-label">Password</span>
                <div className="admin-login-input-wrap">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    className="admin-login-input admin-login-input--password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    className="admin-login-eye"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    )}
                  </button>
                </div>
              </label>

              <div className="admin-login-options">
                <label className="admin-login-remember">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                  />
                  <span>Remember this device</span>
                </label>
                <span className="admin-login-forgot">Forgot password?</span>
              </div>

              <button
                type="submit"
                className="admin-login-submit"
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="admin-login-divider">
              <span>PORTFOLIO ACCESS</span>
            </div>

            <div className="admin-login-footer">
              <Link href="/" className="admin-login-back">
                ← Back to portfolio
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
