import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_PROFILE, type StudioProfile } from '../data/profile';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  ready: boolean;
  reducedMotion: boolean;
  profile?: StudioProfile;
}

export const Hero: React.FC<HeroProps> = ({
  ready,
  reducedMotion,
  profile = STUDIO_PROFILE,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const figureFrameRef = useRef<HTMLDivElement | null>(null);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const outlineRefs = useRef<SVGPathElement[]>([]);

  const [isHovered, setIsHovered] = useState(false);

  const registerOutline = (index: number) => (el: SVGPathElement | null) => {
    if (el) outlineRefs.current[index] = el;
  };

  useEffect(() => {
    if (!ready) return;

    const chars = titleRef.current?.querySelectorAll('.hero__char') ?? [];
    const gridEl = gridRef.current;

    if (reducedMotion) {
      if (gridEl) gridEl.style.opacity = '1';
      chars.forEach((c) => {
        (c as HTMLElement).style.opacity = '1';
        (c as HTMLElement).style.transform = 'none';
      });
      return;
    }

    const ctx = gsap.context(() => {
      if (gridEl) {
        gsap.fromTo(
          gridEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.9, ease: 'power2.out' }
        );
      }

      if (chars.length) {
        gsap.fromTo(
          chars,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.025,
            ease: 'power3.out',
            delay: 0.05,
          }
        );
      }

      gsap.fromTo(
        '.hero__reveal-item',
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.07,
          ease: 'power2.out',
          delay: 0.18,
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, [ready, reducedMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    const portraitWrap = portraitWrapRef.current;
    const outlines = outlineRefs.current.filter(Boolean);

    outlines.forEach((path) => {
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = reducedMotion ? '0' : `${len * 0.45}`;
    });

    if (reducedMotion || !stage) {
      if (portraitWrap) portraitWrap.style.setProperty('--morph-t', '0');
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (portraitWrap) {
            portraitWrap.style.setProperty('--morph-t', Math.min(1, p * 1.1).toFixed(3));
          }
          const drawCompletion = Math.min(1, 0.55 + p * 0.45);
          outlines.forEach((path) => {
            const len = path.getTotalLength();
            path.style.strokeDashoffset = `${len * (1 - drawCompletion)}`;
          });
        },
      });
    }, stageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const nameWords = profile.name.split(' ').filter(Boolean);

  return (
    <div id="cover">
      <section ref={stageRef} className="hero-stage" aria-label="Introduction">
        <div className="hero">
          <div
            ref={gridRef}
            className="hero__grid-layer medium-graphite-grid"
            aria-hidden="true"
          />
          <div className="hero__wash-layer paper-edge-wash" aria-hidden="true" />

          <div className="hero__container">
            <div className="hero__intro">
              <div className="hero__kicker hero__reveal-item">
                <span className="hero__kicker-dash" aria-hidden="true" />
                <span>{profile.location}</span>
              </div>

              {nameWords.length > 0 ? (
                <h1 ref={titleRef} className="hero__title" aria-label={profile.name}>
                  {nameWords.map((word, wIdx) => (
                    <span key={`${word}-${wIdx}`} className="hero__word">
                      {Array.from(word).map((char, cIdx) => (
                        <span
                          key={`${char}-${cIdx}`}
                          className="hero__char"
                          aria-hidden="true"
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                  ))}
                </h1>
              ) : (
                <h1 ref={titleRef} className="hero__title">
                  <span className="hero__nowrap">Full-Stack</span> and AI Developer
                </h1>
              )}

              {nameWords.length > 0 && (
                <p className="hero__role hero__reveal-item">
                  <span className="hero__nowrap">Full-Stack</span> and AI Developer
                </p>
              )}

              <p className="hero__tagline hero__reveal-item">{profile.tagline}</p>

              <div className="hero__actions hero__reveal-item">
                <a href="#projects" className="hero__btn hero__btn--primary">
                  View projects
                </a>
                {profile.cvUrl && (
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero__btn hero__btn--secondary"
                  >
                    Download CV
                  </a>
                )}
              </div>

              <div className="hero__social-links hero__reveal-item">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero__social-link"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                      <path d="M12 0.5C5.37 0.5 0 5.87 0 12.5c0 5.31 3.44 9.81 8.21 11.4.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.04-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.9-.01 3.29 0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63 0.5 12 0.5Z" />
                    </svg>
                    <span>GitHub</span>
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero__social-link"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                    </svg>
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>

            <div className="hero__figure-col">
              <div
                ref={figureFrameRef}
                className={`hero__figure-frame ${isHovered ? 'is-hovered' : ''}`}
                tabIndex={0}
                role="img"
                aria-label={`${profile.name} portrait sketch`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onFocus={() => setIsHovered(true)}
                onBlur={() => setIsHovered(false)}
              >
                <div ref={portraitWrapRef} className="hero__portrait-wrap">
                  <img
                    src={profile.portraitBackingUrl}
                    alt=""
                    aria-hidden="true"
                    className="hero__portrait-layer hero__portrait-img hero__portrait-backing"
                  />

                  <img
                    src={profile.portraitUrl}
                    alt={`${profile.name} — pencil portrait study`}
                    className="hero__portrait-layer hero__portrait-img hero__portrait-sanguine"
                  />

                  <div
                    aria-hidden="true"
                    className="hero__portrait-layer hero__portrait-mask hero__portrait-graphite"
                    style={{
                      maskImage: `url(${profile.portraitUrl})`,
                      WebkitMaskImage: `url(${profile.portraitUrl})`,
                    }}
                  />

                  <svg
                    className="hero__figure-svg"
                    viewBox="0 0 340 440"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <g>
                      <line x1="176" y1="18" x2="176" y2="420" className="hero__construction-line" />
                      <line x1="34" y1="186" x2="310" y2="186" className="hero__construction-line" />
                      <circle cx="176" cy="182" r="76" className="hero__construction-line" />
                    </g>

                    <g filter="url(#pencil-texture)">
                      <path
                        ref={registerOutline(0)}
                        className="hero__sketch-outline"
                        strokeWidth="1.35"
                        strokeOpacity="0.6"
                        d="M 42 42 L 42 22 L 64 22 M 276 22 L 298 22 L 298 42"
                      />
                      <path
                        ref={registerOutline(1)}
                        className="hero__sketch-outline"
                        strokeWidth="1.35"
                        strokeOpacity="0.6"
                        d="M 42 384 L 42 406 L 64 406 M 276 406 L 298 406 L 298 384"
                      />
                    </g>
                  </svg>
                </div>
              </div>
              <p className="hero__figure-caption">{profile.portraitNote}</p>
            </div>
          </div>

          <a href="#projects" className="hero__scroll-cue" aria-label="Scroll to projects">
            <span className="hero__scroll-text">projects</span>
            <svg className="hero__scroll-arrow" viewBox="0 0 24 30" aria-hidden="true">
              <path d="M12 3 C11.5 11, 12.4 18, 12 25 M6 19 C9 22, 11 25, 12 26 C13.5 24, 16 21, 18 19" />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
};
