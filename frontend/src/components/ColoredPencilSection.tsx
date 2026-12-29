import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COLORED_PENCIL_SECTION } from '../data/coloredPencil';
import './ColoredPencilSection.css';

gsap.registerPlugin(ScrollTrigger);

interface ColoredPencilSectionProps {
  reducedMotion: boolean;
  data?: typeof COLORED_PENCIL_SECTION;
}

const DRIFT_PETALS = [
  { id: 'pt-1', top: '12%', left: '8%', color: '#ff6f61', rot: -18, scale: 1 },
  { id: 'pt-2', top: '28%', left: '88%', color: '#ffb703', rot: 24, scale: 1.15 },
  { id: 'pt-3', top: '52%', left: '4%', color: '#1b998b', rot: 42, scale: 0.9 },
  { id: 'pt-4', top: '66%', left: '92%', color: '#ff6f61', rot: -32, scale: 1.05 },
  { id: 'pt-5', top: '84%', left: '14%', color: '#6a2c70', rot: 14, scale: 0.95 },
  { id: 'pt-6', top: '42%', left: '74%', color: '#ffb703', rot: -22, scale: 0.85 },
];

const FloralCornerSvg: React.FC<{ className: string }> = ({ className }) => (
  <svg
    className={`cp-floral-border ${className}`}
    viewBox="0 0 260 220"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Stems & leaves */}
    <path
      className="cp-floral-stroke cp-floral-draw"
      stroke="var(--accent-teal)"
      strokeWidth="2"
      d="M 14 195 C 24 135, 58 92, 118 52 C 156 26, 202 18, 242 16"
    />
    <path
      className="cp-floral-stroke cp-floral-draw"
      stroke="var(--accent-teal)"
      strokeWidth="1.6"
      d="M 52 118 C 36 96, 36 74, 58 76 C 68 92, 62 110, 52 118 Z M 98 68 C 94 42, 114 28, 128 44 C 120 60, 108 66, 98 68 Z"
    />
    {/* Coral Blossom */}
    <path
      className="cp-floral-stroke cp-floral-draw"
      stroke="var(--accent-coral)"
      strokeWidth="2.1"
      d="M 74 84 C 54 62, 76 34, 96 58 C 118 38, 144 66, 118 88 C 138 112, 108 134, 92 108 C 68 128, 48 102, 74 84 Z"
    />
    {/* Marigold / Saffron Accent */}
    <path
      className="cp-floral-stroke cp-floral-draw"
      stroke="var(--accent-saffron)"
      strokeWidth="2"
      d="M 156 36 C 146 14, 174 6, 182 28 C 202 18, 214 42, 192 52 C 202 72, 174 82, 166 60 C 146 68, 138 46, 156 36 Z"
    />
    {/* Plum Bud */}
    <path
      className="cp-floral-stroke cp-floral-draw"
      stroke="var(--accent-plum)"
      strokeWidth="1.8"
      d="M 32 152 C 12 146, 14 124, 34 128 C 46 132, 46 146, 32 152 Z"
    />
  </svg>
);

export const ColoredPencilSection: React.FC<ColoredPencilSectionProps> = ({
  reducedMotion,
  data = COLORED_PENCIL_SECTION,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const strokes = Array.from(
      section.querySelectorAll<SVGPathElement>('.cp-floral-draw')
    );

    strokes.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = reducedMotion ? '0' : `${len}`;
    });

    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Draw floral borders in with colored-pencil stroke effect
      gsap.to(strokes, {
        strokeDashoffset: 0,
        duration: 1.25,
        stagger: 0.09,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      });

      // Petals drift in on scroll with slight random rotation
      const petals = gsap.utils.toArray<HTMLElement>('.cp-petal');
      petals.forEach((petal, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          petal,
          {
            y: -36 * dir,
            x: -22 * dir,
            rotation: -20 * dir,
            opacity: 0.2,
          },
          {
            y: 42 * dir,
            x: 24 * dir,
            rotation: 28 * dir,
            opacity: 0.78,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      const revealTargets = section.querySelectorAll('.cp-reveal');
      const gridEl = section.querySelector('.cp-services-grid');
      if (revealTargets.length > 0 && gridEl) {
        gsap.fromTo(
          revealTargets,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: gridEl,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, data.services.length, data.notes.length]);

  return (
    <section
      id="notes"
      ref={sectionRef}
      className="cp-section medium-crosshatch"
      aria-labelledby="cp-heading"
    >
      <FloralCornerSvg className="cp-floral-border--tl" />
      <FloralCornerSvg className="cp-floral-border--br" />

      {/* Drifting colored-pencil petals */}
      <div className="cp-petals-layer" aria-hidden="true">
        {DRIFT_PETALS.map((petal) => (
          <svg
            key={petal.id}
            className="cp-petal"
            width="28"
            height="28"
            viewBox="0 0 28 28"
            style={{
              top: petal.top,
              left: petal.left,
              transform: `rotate(${petal.rot}deg) scale(${petal.scale})`,
            }}
          >
            <path
              d="M 14 3 C 22 7, 24 18, 14 25 C 4 18, 6 7, 14 3 Z"
              fill={petal.color}
              fillOpacity="0.24"
              stroke={petal.color}
              strokeWidth="1.4"
            />
          </svg>
        ))}
      </div>

      <div className="cp-inner">
        <header className="cp-header">
          <div className="cp-kicker">
            <span className="cp-kicker__dots" aria-hidden="true">
              <span style={{ background: 'var(--palette-coral)' }} />
              <span style={{ background: 'var(--palette-saffron)' }} />
              <span style={{ background: 'var(--palette-teal)' }} />
              <span style={{ background: 'var(--palette-plum)' }} />
            </span>
            <span>{data.sheetLabel}</span>
          </div>
          <h2 id="cp-heading" className="cp-title">
            {data.heading}
          </h2>
          <p className="cp-sub">{data.subheading}</p>
        </header>

        {/* Services Cards with Pencil-Shaded Fill Buttons */}
        <div className="cp-services-grid">
          {data.services.map((srv) => (
            <article
              key={srv.id}
              className="cp-card cp-reveal"
              data-accent={srv.accentColor}
            >
              <span className="cp-card__tag">{srv.tag}</span>
              <h3 className="cp-card__title">{srv.title}</h3>
              <p className="cp-card__desc">{srv.description}</p>

              <a href={srv.ctaHref} className="scribble-btn">
                <svg
                  className="scribble-btn__fill"
                  viewBox="0 0 220 48"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="scribble-btn__fill-path"
                    d="M -8 10 L 34 40 L 66 6 L 106 42 L 142 6 L 182 42 L 228 8"
                  />
                </svg>
                <span>{srv.ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>

        {/* Margin Essays / Playful Sketchbook Notes */}
        <div>
          <div className="cp-notes-header">
            <h3 className="cp-notes-title">Technical Notes &amp; Articles</h3>
            <span className="cp-notes-hint">engineering · architecture</span>
          </div>

          <div className="cp-notes-grid">
            {data.notes.map((note) => (
              <article
                key={note.id}
                className="cp-note cp-reveal"
                data-accent={note.accentColor}
              >
                <div className="cp-note__meta">
                  <span>{note.date}</span>
                  <span>{note.readTime}</span>
                </div>
                <h4 className="cp-note__title">{note.title}</h4>
                <p className="cp-note__excerpt">{note.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
