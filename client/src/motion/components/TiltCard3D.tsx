import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export interface TiltCard3DProps {
  children: React.ReactNode;
  maxTilt?: number;
  scale?: number;
  glare?: boolean;
  reducedMotion?: boolean;
  className?: string;
  cursorLabel?: string;
  onClick?: () => void;
}

/**
 * Motion #18: 3D Tilt
 * Perspective tilt with real-time dynamic specular glare following cursor coordinates.
 */
export const TiltCard3D: React.FC<TiltCard3DProps> = ({
  children,
  maxTilt = 14,
  scale = 1.03,
  glare = true,
  reducedMotion = false,
  className = '',
  cursorLabel = 'INSPECT',
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sc = useMotionValue(1);

  const springRx = useSpring(rx, { stiffness: 220, damping: 20 });
  const springRy = useSpring(ry, { stiffness: 220, damping: 20 });
  const springScale = useSpring(sc, { stiffness: 240, damping: 22 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rx.set((0.5 - py) * maxTilt * 2);
    ry.set((px - 0.5) * maxTilt * 2);
    sc.set(scale);
    if (glare) {
      setGlarePos({ x: px * 100, y: py * 100, opacity: 0.28 });
    }
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
    sc.set(1);
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div style={{ perspective: 950 }} className="relative">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onClick}
        data-cursor-label={cursorLabel}
        style={
          reducedMotion
            ? undefined
            : {
                rotateX: springRx,
                rotateY: springRy,
                scale: springScale,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative overflow-hidden ${className}`}
      >
        {children}
        {glare && !reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: glarePos.opacity,
              background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.55), transparent 58%)`,
            }}
          />
        )}
      </motion.div>
    </div>
  );
};
