import React, { useCallback, useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
}

export interface ConfettiBurstProps {
  children: (trigger: (e?: React.MouseEvent) => void) => React.ReactNode;
  particleCount?: number;
  spread?: number;
  colors?: string[];
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #9: Confetti
 * Zero-dependency 60fps HTML5 Canvas particle burst emitter.
 */
export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  children,
  particleCount = 55,
  spread = 75,
  colors = ['#8b5cf6', '#38bdf8', '#c084fc', '#00e5ff', '#f472b6', '#ffffff'],
  reducedMotion = false,
  className = '',
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  const step = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const alive: Particle[] = [];
    for (const p of particlesRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.985;
      p.rotation += p.vRot;
      p.alpha -= 0.014;
      if (p.alpha > 0.02) {
        alive.push(p);
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
    }
    particlesRef.current = alive;

    if (alive.length > 0) {
      rafRef.current = requestAnimationFrame(step);
    } else {
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const trigger = useCallback(
    (e?: React.MouseEvent) => {
      if (reducedMotion) return;
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;

      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.max(300, rect.width + 240);
      canvas.height = Math.max(240, rect.height + 240);

      const originX = e
        ? e.clientX - rect.left + 120
        : canvas.width / 2;
      const originY = e
        ? e.clientY - rect.top + 120
        : canvas.height / 2;

      const spreadRad = (spread * Math.PI) / 180;
      for (let i = 0; i < particleCount; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * spreadRad * 2.2;
        const speed = 3.2 + Math.random() * 6.4;
        particlesRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
        });
      }

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(step);
      }
    },
    [colors, particleCount, reducedMotion, spread, step]
  );

  return (
    <div ref={wrapRef} className={`relative inline-block ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[120px] -left-[120px] z-50"
      />
      {children(trigger)}
    </div>
  );
};
