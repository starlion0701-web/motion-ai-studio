import React from 'react';
import { motion } from 'framer-motion';

export interface SplitTextMotionProps {
  text: string;
  mode?: 'words' | 'chars';
  stagger?: number;
  duration?: number;
  delay?: number;
  reducedMotion?: boolean;
  replayKey?: number;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}

/**
 * Motion #12: Split Text
 * Breaks text into word or character tokens with 3D perspective stagger.
 */
export const SplitTextMotion: React.FC<SplitTextMotionProps> = ({
  text,
  mode = 'words',
  stagger = 0.055,
  duration = 0.55,
  delay = 0,
  reducedMotion = false,
  replayKey = 0,
  className = '',
  as: Tag = 'h2',
}) => {
  if (reducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const tokens = mode === 'chars' ? Array.from(text) : text.split(' ');

  return (
    <Tag key={replayKey} className={className} style={{ perspective: 600 }}>
      {tokens.map((token, idx) => (
        <motion.span
          key={`${idx}-${token}`}
          initial={{ opacity: 0, y: 24, rotateX: -45 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{
            duration,
            delay: delay + idx * stagger,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block will-change-transform"
          style={{ marginRight: mode === 'words' ? '0.28em' : undefined }}
        >
          {token === ' ' ? '\u00A0' : token}
        </motion.span>
      ))}
    </Tag>
  );
};
