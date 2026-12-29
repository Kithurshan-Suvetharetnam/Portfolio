import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPERIENCE_TIMELINE, type ExperienceEntry } from '../data/sketchbook';
import './ExperienceTimeline.css';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceTimelineProps {
  reducedMotion: boolean;
  entries?: ExperienceEntry[];
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({
  reducedMotion,
  entries = EXPERIENCE_TIMELINE.entries,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section || !path) return;

    const totalLen = path.getTotalLength();
    path.style.strokeDasharray = `${totalLen}`;

    if (reducedMotion) {
      path.style.strokeDashoffset = '0';
      return;
    }

    path.style.strokeDashoffset = `${totalLen}`;

    const ctx = gsap.context(() => {
      // Single SVG path draws itself as you scroll
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline-stage',
          start: 'top 72%',
          end: 'bottom 78%',
          scrub: 0.45,
        },
      });

      // Each job node appears with a small "pencil tap" + card reveal
      const items = gsap.utils.toArray<HTMLElement>('.timeline-item');
      items.forEach((item) => {
        const node = item.querySelector('.timeline-node');
        const ring = item.querySelector('.timeline-node__ring');
        const card = item.querySelector('.timeline-card');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: 'top 80%',
            once: true,
          },
        });

        if (node) {
          tl.fromTo(
            node,
            { scale: 0.2, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(2.6)' },
            0
          );
        }

        if (ring) {
          tl.fromTo(
            ring,
            { scale: 0.6, opacity: 0.9 },
            { scale: 1.9, opacity: 0, duration: 0.55, ease: 'power2.out' },
            0.05
          );
        }

        if (card) {
          tl.fromTo(
            card,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
            0.08
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, entries.length]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="experience-section medium-graphite-grid"
      aria-labelledby="experience-heading"
    >
      <div className="experience-inner">
        <header className="experience-header">
          <div className="experience-kicker">{EXPERIENCE_TIMELINE.sheetLabel}</div>
          <h2 id="experience-heading" className="experience-title">
            {EXPERIENCE_TIMELINE.heading}
          </h2>
          <p className="experience-sub">{EXPERIENCE_TIMELINE.subheading}</p>
        </header>

        <div className="timeline-stage">
          {/* Hand-drawn SVG path running down the page */}
          <svg
            className="timeline-svg"
            viewBox="0 0 64 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line x1="32" y1="0" x2="32" y2="1000" className="timeline-svg__guide" />
            <path
              ref={pathRef}
              className="timeline-svg__path"
              filter="url(#pencil-texture)"
              d="M 32 8 C 46 110, 18 220, 32 330 C 44 440, 20 550, 32 660 C 44 770, 20 885, 32 992"
            />
          </svg>

          {entries.map((entry, idx) => {
            const sideClass =
              idx % 2 === 0 ? 'timeline-item--left' : 'timeline-item--right';

            return (
              <div key={entry.id} className={`timeline-item ${sideClass}`}>
                <div className="timeline-node" aria-hidden="true">
                  <span className="timeline-node__ring" />
                  <span className="timeline-node__dot" />
                </div>

                <article className="timeline-card" tabIndex={0}>
                  <div className="timeline-card__meta">
                    <span>{entry.period}</span>
                    <span className="timeline-card__location">{entry.location}</span>
                  </div>

                  <h3 className="timeline-card__role">{entry.role}</h3>
                  <div className="timeline-card__company">{entry.company}</div>

                  <p className="timeline-card__summary">{entry.summary}</p>

                  <ul className="timeline-card__list">
                    {entry.highlights.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>

                  <code className="timeline-card__code">{entry.engineeringNote}</code>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
