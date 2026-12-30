import React, { useEffect, useState, type RefObject } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export interface CursorContextProps {
  containerRef: RefObject<HTMLElement | null>;
  enabled?: boolean;
  size?: number;
  showRing?: boolean;
  accentColor?: string;
  reducedMotion?: boolean;
}

/**
 * Motion #8: Cursor with Context
 * Scoped floating magnetic spotlight cursor that morphs label & scale based on `data-cursor-label`.
 */
export const CursorContext: React.FC<CursorContextProps> = ({
  containerRef,
  enabled = true,
  size = 34,
  showRing = true,
  accentColor = '#38bdf8',
  reducedMotion = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);

  const smoothX = useSpring(mx, { stiffness: 360, damping: 28, mass: 0.35 });
  const smoothY = useSpring(my, { stiffness: 360, damping: 28, mass: 0.35 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !enabled || reducedMotion) {
      setVisible(false);
      return;
    }

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      mx.set(e.clientX - rect.left);
      my.set(e.clientY - rect.top);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const contextHost = target?.closest<HTMLElement>('[data-cursor-label]');
      setLabel(contextHost?.dataset.cursorLabel ?? null);
    };

    const onLeave = () => {
      setVisible(false);
      setLabel(null);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [containerRef, enabled, reducedMotion, mx, my]);

  if (!enabled || reducedMotion || !visible) return null;

  const expanded = Boolean(label);
  const diameter = expanded ? Math.max(size * 1.9, 64) : size;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-40 flex items-center justify-center rounded-full"
      style={{
        x: smoothX,
        y: smoothY,
        width: diameter,
        height: diameter,
        marginLeft: -diameter / 2,
        marginTop: -diameter / 2,
        border: showRing ? `1.5px solid ${accentColor}` : 'none',
        backgroundColor: expanded ? `${accentColor}28` : `${accentColor}12`,
        boxShadow: showRing ? `0 0 24px -4px ${accentColor}88` : 'none',
        backdropFilter: expanded ? 'blur(6px)' : undefined,
        transition: 'width 0.18s ease, height 0.18s ease, margin 0.18s ease, background-color 0.18s ease',
      }}
    >
      {expanded ? (
        <span className="font-mono-code text-[9px] font-semibold tracking-widest text-white">
          {label}
        </span>
      ) : (
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
      )}
    </motion.div>
  );
};
