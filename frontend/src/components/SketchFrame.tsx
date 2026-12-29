import React, { useEffect, useRef } from 'react';
import rough from 'roughjs';
import type { SketchbookTheme } from '../hooks/useTheme';

interface SketchFrameProps {
  width: number;
  height: number;
  theme: SketchbookTheme;
  className?: string;
  roughness?: number;
  strokeWidth?: number;
  padding?: number;
  seed?: number;
}

/**
 * Renders a hand-drawn Rough.js SVG frame box that updates with theme changes.
 */
export const SketchFrame: React.FC<SketchFrameProps> = ({
  width,
  height,
  theme,
  className = '',
  roughness = 1.6,
  strokeWidth = 1.2,
  padding = 4,
  seed = 12,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    const strokeColor = theme === 'day' ? '#2b2b2b' : '#cdd3e0';
    const rc = rough.svg(svg);
    const node = rc.rectangle(
      padding,
      padding,
      Math.max(10, width - padding * 2),
      Math.max(10, height - padding * 2),
      {
        stroke: strokeColor,
        strokeWidth,
        roughness,
        bowing: 1.4,
        seed,
      }
    );

    svg.appendChild(node);
  }, [width, height, theme, roughness, strokeWidth, padding, seed]);

  return (
    <svg
      ref={svgRef}
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    />
  );
};
