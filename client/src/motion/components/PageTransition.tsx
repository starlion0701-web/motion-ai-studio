import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface PageTransitionProps {
  pageKey: string;
  children: React.ReactNode;
  duration?: number;
  variant?: 'curtain' | 'blur-zoom' | 'slide-up';
  accentColor?: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #1: Page Transition
 * Cinematic page transition wrapper supporting curtain, blur-zoom, and slide-up modes.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  pageKey,
  children,
  duration = 0.5,
  variant = 'blur-zoom',
  accentColor = '#8b5cf6',
  reducedMotion = false,
  className = '',
}) => {
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const variants =
    variant === 'slide-up'
      ? {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -20 },
        }
      : {
          initial: { opacity: 0, scale: 0.985, filter: 'blur(8px)' },
          animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
          exit: { opacity: 0, scale: 1.01, filter: 'blur(6px)' },
        };

  return (
    <div className={`relative ${className}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={pageKey}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        >
          {variant === 'curtain' && (
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: 1 }}
              animate={{ scaleY: 0 }}
              transition={{ duration: duration * 0.95, ease: [0.76, 0, 0.24, 1] }}
              style={{
                transformOrigin: 'top',
                background: `linear-gradient(135deg, ${accentColor}, #06070c)`,
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          )}
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
