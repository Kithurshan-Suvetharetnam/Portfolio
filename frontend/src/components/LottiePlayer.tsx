import React, { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';

interface LottiePlayerProps {
  animationData: Record<string, unknown>;
  loop?: boolean;
  autoplay?: boolean;
  reducedMotion?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Code-split wrapper around lottie_light (SVG-only, no eval) that honors
 * prefers-reduced-motion by stopping on the final frame.
 */
export const LottiePlayer: React.FC<LottiePlayerProps> = ({
  animationData,
  loop = false,
  autoplay = true,
  reducedMotion = false,
  className = '',
  ariaLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let anim: AnimationItem | null = null;

    import('lottie-web/build/player/lottie_light').then((mod) => {
      if (cancelled || !containerRef.current) return;
      const lottie = mod.default;

      anim = lottie.loadAnimation({
        container: containerRef.current,
        renderer: 'svg',
        loop: reducedMotion ? false : loop,
        autoplay: reducedMotion ? false : autoplay,
        animationData,
      });

      if (reducedMotion) {
        const endFrame = Math.max(0, anim.totalFrames - 1);
        anim.goToAndStop(endFrame, true);
      }
    });

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [animationData, loop, autoplay, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={className}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    />
  );
};
