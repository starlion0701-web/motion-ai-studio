import React from 'react';
import { motion } from 'framer-motion';

export interface StaggeredScrollProps {
  children: React.ReactNode;
  stagger?: number;
  distance?: number;
  duration?: number;
  delay?: number;
  reducedMotion?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Motion #2: Staggered Scroll
 * Cascades child items smoothly into view with configurable stagger and distance.
 */
export const StaggeredScroll: React.FC<StaggeredScrollProps> = ({
  children,
  stagger = 0.1,
  distance = 32,
  duration = 0.65,
  delay = 0,
  reducedMotion = false,
  replayKey = 0,
  className = '',
}) => {
  const childArray = React.Children.toArray(children);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={replayKey}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            delayChildren: delay,
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {childArray.map((child, idx) => (
        <motion.div
          key={idx}
          variants={{
            hidden: { opacity: 0, y: distance, scale: 0.97 },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                duration,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};
