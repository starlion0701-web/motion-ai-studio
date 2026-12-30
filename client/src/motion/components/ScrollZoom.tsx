import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export interface ScrollZoomProps {
  children: React.ReactNode;
  maxScale?: number;
  manualProgress?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #14: Scroll Zoom
 * Smoothly zooms media in response to viewport scroll progress (or optional manual scrub progress).
 */
export const ScrollZoom: React.FC<ScrollZoomProps> = ({
  children,
  maxScale = 1.24,
  manualProgress,
  reducedMotion = false,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;
    if (reducedMotion) {
      gsap.set(target, { scale: 1 });
      return;
    }

    if (typeof manualProgress === 'number') {
      const clamped = Math.max(0, Math.min(1, manualProgress));
      setProgress(clamped);
      gsap.to(target, {
        scale: 1 + clamped * (maxScale - 1),
        duration: 0.25,
        ease: 'power2.out',
      });
      return;
    }

    const host = hostRef.current;
    if (!host) return;
    let scrollParent: HTMLElement | Window = window;
    let curr = host.parentElement;
    while (curr) {
      const st = window.getComputedStyle(curr);
      if (/(auto|scroll)/.test(st.overflowY)) {
        scrollParent = curr;
        break;
      }
      curr = curr.parentElement;
    }

    const onScroll = () => {
      const rect = host.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = 1 - Math.abs(rect.top + rect.height / 2 - vh / 2) / (vh * 0.75);
      const clamped = Math.max(0, Math.min(1, p));
      setProgress(clamped);
      gsap.to(target, {
        scale: 1 + clamped * (maxScale - 1),
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    scrollParent.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => scrollParent.removeEventListener('scroll', onScroll);
  }, [maxScale, manualProgress, reducedMotion]);

  return (
    <div ref={hostRef} className={`relative overflow-hidden rounded-2xl ${className}`}>
      <div ref={targetRef} className="will-change-transform">
        {children}
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono-code text-[10px] text-sky-300 backdrop-blur-md">
        ZOOM {(1 + progress * (maxScale - 1)).toFixed(2)}x
      </div>
    </div>
  );
};
