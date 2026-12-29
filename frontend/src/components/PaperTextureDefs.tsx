import React from 'react';

/**
 * Shared SVG definitions for paper grain (feTurbulence at 6-8% opacity),
 * organic pencil line displacement, and photo-to-sketch edge detection.
 */
export const PaperTextureDefs: React.FC = () => {
  return (
    <>
      <svg className="sr-only" aria-hidden="true" width="0" height="0">
        <defs>
          {/* Paper grain noise filter */}
          <filter id="paper-grain-filter" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves={4}
              seed={17}
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="
                0 0 0 0 0.25
                0 0 0 0 0.22
                0 0 0 0 0.18
                0 0 0 0.9 0"
              in="noise"
              result="tintedNoise"
            />
          </filter>

          {/* Subtle graphite wobble for hand-drawn lines */}
          <filter id="pencil-texture" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.045"
              numOctaves={2}
              seed={4}
              result="pencilNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="pencilNoise"
              scale={1.35}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Crosshatch SVG pattern for Hero hover shadow */}
          <pattern
            id="crosshatch-shadow"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(28)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="12"
              stroke="var(--line-graphite)"
              strokeWidth="0.9"
              strokeOpacity="0.34"
            />
            <line
              x1="0"
              y1="6"
              x2="12"
              y2="6"
              stroke="var(--line-graphite)"
              strokeWidth="0.7"
              strokeOpacity="0.22"
            />
          </pattern>

          {/* Photo-to-sketch edge enhancement filter (for custom portraits) */}
          <filter id="photo-to-sketch-filter" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" result="gray" />
            <feConvolveMatrix
              order="3"
              kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1"
              in="gray"
              result="edges"
            />
            <feComponentTransfer in="edges" result="invertedEdges">
              <feFuncR type="linear" slope="-1.8" intercept="1" />
              <feFuncG type="linear" slope="-1.8" intercept="1" />
              <feFuncB type="linear" slope="-1.8" intercept="1" />
            </feComponentTransfer>
            <feBlend mode="multiply" in="invertedEdges" in2="gray" />
          </filter>

          {/* Loose, uneven painted deckle-edge clip path for gallery cards */}
          <clipPath id="painted-deckle-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0.018 0.024 Q 0.16 0.008, 0.34 0.019 T 0.68 0.012 Q 0.86 0.022, 0.985 0.015 C 0.996 0.18, 0.984 0.36, 0.992 0.56 C 0.985 0.76, 0.995 0.89, 0.982 0.982 Q 0.82 0.994, 0.62 0.981 T 0.28 0.991 Q 0.12 0.982, 0.014 0.986 C 0.006 0.81, 0.021 0.64, 0.011 0.44 C 0.02 0.25, 0.008 0.11, 0.018 0.024 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Fixed full-viewport paper grain layer */}
      <svg
        className="paper-grain-overlay"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="100%" height="100%" filter="url(#paper-grain-filter)" />
      </svg>
    </>
  );
};
