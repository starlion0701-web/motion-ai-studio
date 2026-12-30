import React, { useId, useState } from 'react';

export interface ImageDistortionProps {
  src?: string;
  alt?: string;
  strength?: number;
  rgbShift?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #13: Image Distortion
 * Velocity-responsive SVG displacement liquid ripple & RGB split shader effect on hover.
 */
export const ImageDistortion: React.FC<ImageDistortionProps> = ({
  src,
  alt = 'Interactive Distortion Visual',
  strength = 26,
  rgbShift = 4,
  reducedMotion = false,
  className = '',
}) => {
  const filterId = useId().replace(/:/g, '');
  const [hoverPower, setHoverPower] = useState(0);
  const [freq, setFreq] = useState(0.015);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHoverPower(1);
    setFreq(0.014 + Math.abs(nx) * 0.02 + Math.abs(ny) * 0.015);
    setOffset({ x: nx * rgbShift * 2.5, y: ny * rgbShift * 2.5 });
  };

  const handleLeave = () => {
    setHoverPower(0);
    setOffset({ x: 0, y: 0 });
  };

  const fallbackBg = (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 25% 25%, #8b5cf6aa, transparent 55%), radial-gradient(circle at 75% 70%, #38bdf8aa, transparent 52%), #0b0d18',
      }}
    >
      <div className="font-mono-code rounded-full border border-white/25 bg-black/40 px-3 py-1 text-[10px] tracking-widest text-sky-200 uppercase">
        LIQUID DISTORTION FILTER
      </div>
      <div className="font-display mt-3 text-xl font-bold text-white">
        이미지 위로 커서를 움직여 보세요
      </div>
    </div>
  );

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor-label="DISTORT"
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950 ${className}`}
    >
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency={freq.toFixed(4)}
              numOctaves={2}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={reducedMotion ? 0 : hoverPower * strength}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div
        className="relative h-full w-full transition-transform duration-300 ease-out"
        style={{
          filter: hoverPower > 0 && !reducedMotion ? `url(#${filterId})` : 'none',
          transform: hoverPower > 0 && !reducedMotion ? 'scale(1.03)' : 'scale(1)',
        }}
      >
        {src ? (
          <img src={src} alt={alt} className="h-full w-full object-cover" />
        ) : (
          fallbackBg
        )}
      </div>

      {/* Subtle RGB chromatic split overlay when active */}
      {!reducedMotion && hoverPower > 0 && src && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-screen transition-transform duration-150"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(1.03)`,
            filter: 'hue-rotate(48deg) saturate(1.8)',
          }}
        />
      )}
    </div>
  );
};
