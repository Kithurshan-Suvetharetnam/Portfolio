import React, { useEffect, useRef, useState } from 'react';
import type { ArtworkVariant } from '../data/projects';
import { PencilSpinner } from './PencilSpinner';

interface PaintedArtworkProps {
  variant: ArtworkVariant;
  primary: string;
  secondary: string;
  accent: string;
  className?: string;
  showLoaderOnMount?: boolean;
}

/**
 * Expressive painted SVG compositions inspired by bold cobalt/magenta/saffron brushwork
 * clipped to an uneven deckle-edge painted mask (#painted-deckle-clip).
 * Uses IntersectionObserver to lazy-mount heavy painted artwork until approaching viewport.
 */
export const PaintedArtwork: React.FC<PaintedArtworkProps> = ({
  variant,
  primary,
  secondary,
  accent,
  className = '',
  showLoaderOnMount = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(!showLoaderOnMount);
  const [loaded, setLoaded] = useState(!showLoaderOnMount);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || inView || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!inView || loaded) return;
    const id = window.setTimeout(() => setLoaded(true), 220);
    return () => window.clearTimeout(id);
  }, [inView, loaded]);

  return (
    <div
      ref={hostRef}
      className={`painted-artwork ${className}`}
      style={{ clipPath: 'url(#painted-deckle-clip)' }}
    >
      {!loaded && (
        <div className="painted-artwork__loader">
          <PencilSpinner />
        </div>
      )}

      {inView && (
      <svg
        className={`painted-artwork__svg ${loaded ? 'is-loaded' : ''}`}
        viewBox="0 0 640 440"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`wash-${variant}-1`} cx="28%" cy="30%" r="65%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.96" />
            <stop offset="100%" stopColor={primary} stopOpacity="0.65" />
          </radialGradient>
          <radialGradient id={`wash-${variant}-2`} cx="75%" cy="35%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.95" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`wash-${variant}-3`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={secondary} stopOpacity="0.92" />
            <stop offset="100%" stopColor={primary} stopOpacity="0.78" />
          </linearGradient>
        </defs>

        {/* Base paper & deep pigment underwash */}
        <rect width="640" height="440" fill={primary} />
        <rect width="640" height="440" fill={`url(#wash-${variant}-1)`} />

        {/* Variant-specific bold painted composition */}
        {variant === 'cobalt-dance' && (
          <g>
            {/* Saffron cloud burst inspired by Image 2 */}
            <path
              d="M 330 20 C 440 35, 530 110, 490 215 C 455 300, 320 270, 310 175 C 300 95, 290 35, 330 20 Z"
              fill={`url(#wash-${variant}-2)`}
            />
            {/* Sweeping magenta & coral skirt/brush arc */}
            <path
              d="M 24 230 C 140 200, 260 170, 355 190 C 460 215, 550 285, 585 375 C 440 415, 210 420, 45 365 Z"
              fill={`url(#wash-${variant}-3)`}
            />
            <path
              d="M 110 380 C 215 290, 330 260, 495 320"
              stroke={accent}
              strokeWidth="18"
              strokeLinecap="round"
              strokeOpacity="0.82"
              fill="none"
            />
            {/* Dark ink gouache shadow & expressive central figure silhouette */}
            <path
              d="M 285 92 C 305 68, 342 74, 348 106 C 354 140, 322 174, 344 218 L 284 222 C 296 178, 264 120, 285 92 Z"
              fill="#111626"
              fillOpacity="0.78"
            />
            <circle cx="145" cy="110" r="34" fill={accent} fillOpacity="0.72" />
            <circle cx="520" cy="120" r="14" fill="#fff8eb" fillOpacity="0.55" />
          </g>
        )}

        {variant === 'saffron-forge' && (
          <g>
            <path
              d="M -20 260 C 140 180, 310 290, 660 150 L 660 460 L -20 460 Z"
              fill={secondary}
              fillOpacity="0.92"
            />
            <path
              d="M 110 60 L 540 120 L 470 330 L 65 255 Z"
              fill={accent}
              fillOpacity="0.85"
            />
            {/* Layered flamegraph pigment bands */}
            {[98, 138, 178, 218, 258].map((y, idx) => (
              <rect
                key={y}
                x={72 + idx * 34}
                y={y}
                width={380 - idx * 54}
                height="24"
                rx="4"
                fill={idx % 2 === 0 ? '#fff6e5' : primary}
                fillOpacity={0.86 - idx * 0.08}
              />
            ))}
            <circle cx="510" cy="95" r="46" fill="#fff4d6" fillOpacity="0.52" />
          </g>
        )}

        {variant === 'magenta-prism' && (
          <g>
            <path
              d="M 0 0 L 420 0 L 240 440 L 0 440 Z"
              fill={secondary}
              fillOpacity="0.86"
            />
            <circle cx="385" cy="210" r="165" fill={accent} fillOpacity="0.78" />
            <path
              d="M 90 340 C 180 150, 360 110, 560 175"
              stroke="#fff4ec"
              strokeWidth="22"
              strokeLinecap="round"
              strokeOpacity="0.65"
              fill="none"
            />
            <path
              d="M 135 90 L 515 90 L 475 350 L 110 330 Z"
              stroke={primary}
              strokeWidth="8"
              strokeDasharray="18 10"
              fill="none"
            />
            <circle cx="245" cy="210" r="52" fill={primary} fillOpacity="0.9" />
          </g>
        )}

        {variant === 'teal-atlas' && (
          <g>
            <path
              d="M -20 140 Q 170 40, 340 165 T 660 140 L 660 440 L -20 440 Z"
              fill={secondary}
              fillOpacity="0.85"
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={`M -10 ${190 + i * 38} Q 160 ${135 + i * 24}, 320 ${210 + i * 32} T 650 ${185 + i * 34}`}
                stroke={i % 2 === 0 ? accent : '#f4efe6'}
                strokeWidth={11 - i * 1.4}
                strokeOpacity={0.85 - i * 0.1}
                strokeLinecap="round"
                fill="none"
              />
            ))}
            <circle cx="485" cy="105" r="54" fill={accent} fillOpacity="0.88" />
          </g>
        )}

        {/* Paint splatters & loose brush flecks */}
        <g fill="#f4efe6" fillOpacity="0.48">
          <circle cx="74" cy="64" r="5" />
          <circle cx="92" cy="52" r="2.5" />
          <circle cx="566" cy="368" r="6" />
          <circle cx="548" cy="382" r="3" />
          <ellipse cx="445" cy="58" rx="9" ry="4" transform="rotate(-24 445 58)" />
        </g>

        {/* Subtle pigment edge vignette */}
        <rect
          width="640"
          height="440"
          fill="none"
          stroke="#14161c"
          strokeOpacity="0.18"
          strokeWidth="16"
        />
      </svg>
      )}
    </div>
  );
};
