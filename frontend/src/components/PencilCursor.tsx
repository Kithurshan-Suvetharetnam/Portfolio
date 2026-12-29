import React, { useEffect, useRef, useState } from 'react';
import type { SketchbookTheme } from '../hooks/useTheme';

interface PencilCursorProps {
  enabled: boolean;
  theme: SketchbookTheme;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  speed: number;
}

/**
 * Canvas-based graphite pencil trail + subtle pencil tip cursor.
 * Automatically disabled on touch devices and when reduced motion is active.
 */
export const PencilCursor: React.FC<PencilCursorProps> = ({ enabled, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setIsFinePointer(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const active = enabled && isFinePointer;

  useEffect(() => {
    if (!active) {
      document.body.classList.remove('has-pencil-cursor');
      return;
    }

    document.body.classList.add('has-pencil-cursor');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const points: TrailPoint[] = [];
    const pointer = { x: -100, y: -100, visible: false, down: false };
    let lastX = -100;
    let lastY = -100;

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const speed = Math.min(Math.hypot(dx, dy), 45);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.visible = true;

      if (lastX >= 0) {
        points.push({ x: e.clientX, y: e.clientY, age: 0, speed });
        if (points.length > 48) points.shift();
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onLeave = () => {
      pointer.visible = false;
    };

    const onDown = () => {
      pointer.down = true;
    };

    const onUp = () => {
      pointer.down = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const strokeBase = theme === 'day' ? '43, 43, 43' : '205, 211, 224';

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += 1;
        if (points[i].age > 26) {
          points.splice(i, 1);
        }
      }

      if (points.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const life = 1 - curr.age / 26;
          const alpha = life * (pointer.down ? 0.28 : 0.14);
          const lineWidth = Math.max(0.55, (pointer.down ? 2.1 : 1.35) - curr.speed * 0.015);

          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(${strokeBase}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
      }

      if (pointer.visible) {
        ctx.save();
        ctx.translate(pointer.x, pointer.y);

        ctx.beginPath();
        ctx.arc(0, 0, pointer.down ? 2.4 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${strokeBase}, 0.9)`;
        ctx.fill();

        ctx.rotate(-Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(9, -3.2);
        ctx.lineTo(24, -3.2);
        ctx.lineTo(24, 3.2);
        ctx.lineTo(9, 3.2);
        ctx.closePath();

        ctx.fillStyle = theme === 'day' ? 'rgba(244, 239, 230, 0.92)' : 'rgba(20, 22, 28, 0.92)';
        ctx.fill();
        ctx.strokeStyle = `rgba(${strokeBase}, 0.85)`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(20, -3.2);
        ctx.lineTo(20, 3.2);
        ctx.strokeStyle = 'rgba(176, 141, 87, 0.9)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.body.classList.remove('has-pencil-cursor');
    };
  }, [active, theme]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 90,
      }}
    />
  );
};
