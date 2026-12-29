import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { STUDIO_PROFILE } from '../data/profile';
import './Preloader.css';

interface PreloaderProps {
  onComplete: () => void;
  reducedMotion: boolean;
  location?: string;
}

/**
 * Graphite Preloader:
 * - Blank page with a single continuous SVG pencil stroke drawing the initials (EV)
 * - Handwritten Caveat percentage reflecting real document + font load readiness
 * - Smudge-wipe erase transition into the Hero cover
 */
export const Preloader: React.FC<PreloaderProps> = ({
  onComplete,
  reducedMotion,
  location = STUDIO_PROFILE.location,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const strokeRef = useRef<SVGPathElement | null>(null);
  const tipRef = useRef<SVGCircleElement | null>(null);
  const smudgeRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);

  const [displayProgress, setDisplayProgress] = useState(0);
  const targetProgressRef = useRef(15);
  const currentProgressRef = useRef(0);

  const finishPreloader = () => {
    if (completedRef.current) return;
    completedRef.current = true;

    const container = containerRef.current;
    const sheet = sheetRef.current;
    const smudge = smudgeRef.current;

    if (reducedMotion || !container || !sheet || !smudge) {
      onComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onComplete();
      },
    });

    // Smudge wipe sweeps across while the graphite sheet blurs & erases out
    tl.fromTo(
      smudge,
      { opacity: 0, xPercent: -100, skewX: -8 },
      {
        opacity: 0.95,
        xPercent: 140,
        skewX: -8,
        duration: 0.72,
        ease: 'power2.inOut',
      },
      0
    )
      .to(
        sheet,
        {
          opacity: 0,
          filter: 'blur(6px)',
          scale: 0.985,
          duration: 0.45,
          ease: 'power2.in',
        },
        0.15
      )
      .to(
        container,
        {
          opacity: 0,
          duration: 0.35,
          ease: 'power1.out',
        },
        0.45
      );
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (reducedMotion) {
      setDisplayProgress(100);
      const id = window.setTimeout(() => finishPreloader(), 220);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.clearTimeout(id);
      };
    }

    const path = strokeRef.current;
    const tip = tipRef.current;
    if (!path) return;

    const totalLength = path.getTotalLength();
    path.style.strokeDasharray = `${totalLength}`;
    path.style.strokeDashoffset = `${totalLength}`;

    let domReady = document.readyState === 'complete';
    let fontsReady = false;

    const updateTargetFromReadiness = () => {
      let score = 20;
      if (document.readyState === 'interactive') score = Math.max(score, 52);
      if (document.readyState === 'complete') {
        domReady = true;
        score = Math.max(score, 78);
      }
      if (fontsReady) {
        score = Math.max(score, domReady ? 100 : 88);
      }
      targetProgressRef.current = score;
    };

    const onReadyStateChange = () => updateTargetFromReadiness();
    const onWindowLoad = () => {
      domReady = true;
      updateTargetFromReadiness();
    };

    document.addEventListener('readystatechange', onReadyStateChange);
    window.addEventListener('load', onWindowLoad);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
        updateTargetFromReadiness();
      });
    } else {
      fontsReady = true;
    }

    updateTargetFromReadiness();

    // Ensure steady realistic progression if document is already cached & instant
    const safetyTimer = window.setTimeout(() => {
      domReady = true;
      fontsReady = true;
      targetProgressRef.current = 100;
    }, 900);

    let rafId = 0;
    let holdFrames = 0;

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;

      // Smoothly interpolate toward real readiness target
      const step = Math.max(0.65, (target - current) * 0.085);
      const next = Math.min(100, current + step);
      currentProgressRef.current = next;

      const rounded = Math.round(next);
      setDisplayProgress(rounded);

      const drawRatio = next / 100;
      path.style.strokeDashoffset = `${totalLength * (1 - drawRatio)}`;

      if (tip) {
        const pt = path.getPointAtLength(totalLength * drawRatio);
        tip.setAttribute('cx', pt.x.toFixed(2));
        tip.setAttribute('cy', pt.y.toFixed(2));
      }

      if (next >= 99.6 && target >= 100) {
        holdFrames += 1;
        if (holdFrames === 18) {
          finishPreloader();
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishPreloader();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('readystatechange', onReadyStateChange);
      window.removeEventListener('load', onWindowLoad);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="preloader paper-surface"
      role="status"
      aria-live="polite"
      aria-label={`Loading sketchbook ${displayProgress}%`}
    >
      <div ref={sheetRef} className="preloader__sheet">
        <div className="preloader__margin-note">
          <span className="preloader__margin-dot" aria-hidden="true" />
          <span>{location ? `${location} · ` : ''}Initializing Engineering Portfolio</span>
        </div>

        <svg
          className="preloader__svg"
          viewBox="0 0 640 180"
          aria-hidden="true"
        >
          {/* Baseline & cap-height construction guides */}
          <line x1="24" y1="42" x2="616" y2="42" className="preloader__guide-line" />
          <line x1="24" y1="138" x2="616" y2="138" className="preloader__guide-line" />
          <line x1="24" y1="90" x2="616" y2="90" className="preloader__guide-line" />

          {/* Single continuous pencil line across the screen forming cursive initials "EV" */}
          <path
            ref={strokeRef}
            className="preloader__stroke"
            filter="url(#pencil-texture)"
            d="M 20 90 C 90 90, 145 92, 195 88 C 230 85, 260 56, 250 44 C 238 30, 210 50, 206 78 C 204 92, 224 90, 240 89 C 212 91, 196 116, 208 134 C 222 152, 262 128, 286 92 C 304 65, 314 44, 326 44 C 338 44, 344 102, 354 136 C 362 108, 384 64, 410 44 C 424 34, 434 62, 422 86 C 414 96, 468 90, 620 90"
          />

          {/* Moving graphite tip marker */}
          <circle
            ref={tipRef}
            cx="20"
            cy="90"
            r="3.2"
            fill="var(--accent-sepia)"
          />
        </svg>

        <div className="preloader__status-row">
          <span className="preloader__caption">
            loading modules &amp; interface assets...
          </span>
          <span className="preloader__percent">{displayProgress}%</span>
        </div>

        <button
          type="button"
          className="preloader__skip"
          onClick={finishPreloader}
        >
          skip intro [esc]
        </button>
      </div>

      <div ref={smudgeRef} className="preloader__smudge" aria-hidden="true" />
    </div>
  );
};
