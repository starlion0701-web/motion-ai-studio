import React from 'react';

export interface InfiniteMarqueeProps {
  items: string[];
  speed?: number;
  pauseOnHover?: boolean;
  accentColor?: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #20: Infinite Marquee
 * Seamless GPU-accelerated continuous ribbon with hover pause and reduced-motion safety.
 */
export const InfiniteMarquee: React.FC<InfiniteMarqueeProps> = ({
  items,
  speed = 22,
  pauseOnHover = true,
  accentColor = '#8b5cf6',
  reducedMotion = false,
  className = '',
}) => {
  const safeItems = items.length > 0 ? items : ['MOTION AI STUDIO', 'WEBGL 3D', 'INTERACTIVE'];
  const repeated = [...safeItems, ...safeItems, ...safeItems, ...safeItems];

  return (
    <div
      className={`relative w-full overflow-hidden py-3 ${className}`}
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
      }}
    >
      <div
        className={`animate-studio-marquee flex items-center gap-4 ${
          pauseOnHover ? 'pause-on-hover' : ''
        }`}
        style={
          {
            '--marquee-duration': `${speed}s`,
            animationPlayState: reducedMotion ? 'paused' : undefined,
          } as React.CSSProperties
        }
      >
        {repeated.map((label, idx) => (
          <div
            key={`${idx}-${label}`}
            className="flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2 text-xs font-semibold tracking-[0.18em] text-slate-200 backdrop-blur-md"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: accentColor,
                boxShadow: `0 0 10px ${accentColor}`,
              }}
            />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
