import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TrailGhost {
  id: number;
  x: number;
  y: number;
  rot: number;
  label: string;
  gradient: string;
  img?: string;
}

export interface ImageTrailProps {
  images?: string[];
  threshold?: number;
  maxItems?: number;
  reducedMotion?: boolean;
  className?: string;
}

const GRADIENTS = [
  'linear-gradient(135deg, #8b5cf6, #38bdf8)',
  'linear-gradient(135deg, #c084fc, #f472b6)',
  'linear-gradient(135deg, #0ea5e9, #6366f1)',
  'linear-gradient(135deg, #a855f7, #00e5ff)',
];

/**
 * Motion #21: Image Trail
 * Spawns fading, rotated editorial frames along the cursor movement path.
 */
export const ImageTrail: React.FC<ImageTrailProps> = ({
  images = [],
  threshold = 55,
  maxItems = 7,
  reducedMotion = false,
  className = '',
}) => {
  const [trails, setTrails] = useState<TrailGhost[]>([]);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const seqRef = useRef(0);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const prev = lastPosRef.current;
    if (prev && Math.hypot(x - prev.x, y - prev.y) < threshold) {
      return;
    }
    lastPosRef.current = { x, y };
    seqRef.current += 1;
    const id = seqRef.current;

    const ghost: TrailGhost = {
      id,
      x,
      y,
      rot: (Math.random() - 0.5) * 22,
      label: `FRAME ${String(id).padStart(2, '0')}`,
      gradient: GRADIENTS[id % GRADIENTS.length],
      img: images.length > 0 ? images[id % images.length] : undefined,
    };

    setTrails((curr) => [...curr.slice(-(maxItems - 1)), ghost]);
    window.setTimeout(() => {
      setTrails((curr) => curr.filter((t) => t.id !== id));
    }, 950);
  };

  return (
    <div
      onMouseMove={handleMove}
      data-cursor-label="TRAIL"
      className={`relative flex h-64 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#070912] select-none ${className}`}
    >
      <div className="pointer-events-none z-10 text-center">
        <span className="font-mono-code rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] tracking-widest text-violet-200 uppercase">
          EDITORIAL IMAGE TRAIL
        </span>
        <p className="mt-2.5 text-xs text-slate-300">
          이 영역 위에서 마우스를 자유롭게 움직이면 잔상 이미지 카드가 펼쳐집니다
        </p>
      </div>

      <AnimatePresence>
        {trails.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0.95, scale: 0.72, rotate: item.rot }}
            animate={{ opacity: 0.9, scale: 1, rotate: item.rot }}
            exit={{ opacity: 0, scale: 0.65, y: 18 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{
              left: item.x - 46,
              top: item.y - 56,
              background: item.gradient,
            }}
            className="pointer-events-none absolute z-20 flex h-28 w-24 flex-col justify-end overflow-hidden rounded-xl border border-white/25 p-2 shadow-2xl"
          >
            {item.img ? (
              <img src={item.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : null}
            <span className="relative z-10 rounded bg-black/55 px-1.5 py-0.5 font-mono-code text-[9px] font-semibold text-white">
              {item.label}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
