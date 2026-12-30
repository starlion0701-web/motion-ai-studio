import React from 'react';
import { motion } from 'framer-motion';

export interface MorphingShapesProps {
  primaryColor?: string;
  secondaryColor?: string;
  speed?: number;
  opacity?: number;
  reducedMotion?: boolean;
  className?: string;
}

const PATH_A =
  'M417,308Q383,366,320,398Q257,430,187,406Q117,382,81,316Q45,250,76,181Q107,112,178,86Q249,60,320,88Q391,116,421,183Q451,250,417,308Z';
const PATH_B =
  'M434,316Q400,382,331,412Q262,442,193,410Q124,378,74,314Q24,250,67,181Q110,112,180,71Q250,30,326,69Q402,108,435,179Q468,250,434,316Z';
const PATH_C =
  'M404,315Q369,380,303,395Q237,410,175,382Q113,354,84,302Q55,250,86,193Q117,136,183,96Q249,56,317,91Q385,126,412,188Q439,250,404,315Z';

/**
 * Motion #19: Morphing Shapes
 * Organic SVG morphing gradient aura orb backdrop.
 */
export const MorphingShapes: React.FC<MorphingShapesProps> = ({
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  speed = 8,
  opacity = 0.55,
  reducedMotion = false,
  className = '',
}) => {
  const gradId = React.useId();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 500 500"
        className="h-[125%] w-[125%] max-w-[680px] blur-3xl"
        style={{ opacity }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>
        </defs>
        <motion.path
          fill={`url(#${gradId})`}
          d={PATH_A}
          animate={
            reducedMotion
              ? undefined
              : {
                  d: [PATH_A, PATH_B, PATH_C, PATH_A],
                  rotate: [0, 22, -16, 0],
                  scale: [1, 1.07, 0.96, 1],
                }
          }
          transition={{
            duration: speed,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </svg>
    </div>
  );
};
