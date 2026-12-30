import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface ControlledParallaxProps {
  children: React.ReactNode;
  depth?: number;
  smoothing?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #4: Controlled Parallax
 * Uses GSAP interpolation reacting to container scroll position and pointer depth.
 */
export const ControlledParallax: React.FC<ControlledParallaxProps> = ({
  children,
  depth = 40,
  smoothing = 0.14,
  reducedMotion = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const layer = layerRef.current;
    if (!container || !layer) return;

    if (reducedMotion) {
      gsap.set(layer, { x: 0, y: 0 });
      return;
    }

    const findScrollParent = (el: HTMLElement | null): HTMLElement | Window => {
      let curr = el?.parentElement ?? null;
      while (curr) {
        const style = window.getComputedStyle(curr);
        if (/(auto|scroll)/.test(style.overflowY)) {
          return curr;
        }
        curr = curr.parentElement;
      }
      return window;
    };

    const scrollTarget = findScrollParent(container);
    const updateOnScroll = () => {
      const rect = container.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - viewportH / 2) / viewportH));
      gsap.to(layer, {
        y: progress * depth * -0.55,
        duration: Math.max(0.12, smoothing * 3),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onPointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      gsap.to(layer, {
        x: nx * depth * 0.25,
        y: ny * depth * 0.2,
        duration: Math.max(0.2, smoothing * 3.5),
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onPointerLeave = () => {
      gsap.to(layer, { x: 0, duration: 0.45, ease: 'power3.out' });
    };

    scrollTarget.addEventListener('scroll', updateOnScroll, { passive: true });
    container.addEventListener('mousemove', onPointerMove);
    container.addEventListener('mouseleave', onPointerLeave);
    updateOnScroll();

    return () => {
      scrollTarget.removeEventListener('scroll', updateOnScroll);
      container.removeEventListener('mousemove', onPointerMove);
      container.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [depth, smoothing, reducedMotion]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div ref={layerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
};
