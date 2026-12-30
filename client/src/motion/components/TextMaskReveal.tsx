import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface TextMaskRevealProps {
  text: string;
  duration?: number;
  delay?: number;
  skew?: number;
  reducedMotion?: boolean;
  replayKey?: number;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

/**
 * Motion #11: Text Mask Reveal
 * Uses GSAP clip-mask & transform reveal with editorial skew and replay support.
 */
export const TextMaskReveal: React.FC<TextMaskRevealProps> = ({
  text,
  duration = 0.85,
  delay = 0,
  skew = 4,
  reducedMotion = false,
  replayKey = 0,
  className = '',
  as: Tag = 'h2',
}) => {
  const innerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    if (reducedMotion) {
      gsap.set(el, { yPercent: 0, skewY: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 112, skewY: skew, opacity: 0.05 },
        {
          yPercent: 0,
          skewY: 0,
          opacity: 1,
          duration,
          delay,
          ease: 'power4.out',
        }
      );
    });

    return () => ctx.revert();
  }, [text, duration, delay, skew, reducedMotion, replayKey]);

  return (
    <Tag className={`overflow-hidden ${className}`}>
      <span ref={innerRef} className="inline-block will-change-transform">
        {text}
      </span>
    </Tag>
  );
};
