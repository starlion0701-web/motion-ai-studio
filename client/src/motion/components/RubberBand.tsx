import React, { useState } from 'react';
import { motion } from 'framer-motion';

export interface RubberBandProps {
  children: React.ReactNode;
  elasticity?: number;
  maxDrag?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #5: Rubber Band
 * Tactile spring-loaded drag interaction that stretches and snaps back smoothly.
 */
export const RubberBand: React.FC<RubberBandProps> = ({
  children,
  elasticity = 0.45,
  maxDrag = 44,
  reducedMotion = false,
  className = '',
}) => {
  const [dragging, setDragging] = useState(false);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      drag
      dragConstraints={{ left: -maxDrag, right: maxDrag, top: -maxDrag, bottom: maxDrag }}
      dragElastic={elasticity}
      dragSnapToOrigin
      dragTransition={{ bounceStiffness: 420, bounceDamping: 18 }}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      whileHover={{ scale: 1.015 }}
      whileDrag={{ scale: 1.04, cursor: 'grabbing' }}
      data-cursor-label={dragging ? 'PULLING' : 'DRAG ME'}
      className={`cursor-grab select-none ${className}`}
    >
      {children}
    </motion.div>
  );
};
