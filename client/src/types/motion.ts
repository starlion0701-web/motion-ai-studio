export type ImplementedMotionId =
  | 'page-transition'
  | 'staggered-scroll'
  | 'sticky-header'
  | 'controlled-parallax'
  | 'rubber-band'
  | 'optimistic-ui'
  | 'magnetic-button'
  | 'cursor-context'
  | 'confetti'
  | 'easter-egg'
  | 'text-mask-reveal'
  | 'split-text'
  | 'image-distortion'
  | 'scroll-zoom'
  | 'horizontal-scroll'
  | 'scroll-pinning'
  | 'video-scrubbing'
  | 'tilt-3d'
  | 'morphing-shapes'
  | 'infinite-marquee'
  | 'image-trail'
  | 'liquid-background';

export type MotionEffectId = ImplementedMotionId;

export type MotionCategory =
  | 'scroll'
  | 'pointer'
  | 'typography'
  | 'webgl-3d'
  | 'micro-interaction'
  | 'layout';

export type MotionEngineType = 'framer-motion' | 'gsap' | 'three' | 'canvas' | 'css';

export interface MotionPropDescriptor {
  key: string;
  label: string;
  type: 'number' | 'boolean' | 'select';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { label: string; value: string }[];
}

export interface MotionRegistryEntry {
  id: MotionEffectId;
  order: number;
  name: string;
  koreanLabel: string;
  category: MotionCategory;
  engine: MotionEngineType;
  status: 'implemented' | 'planned';
  phase: 1 | 2;
  description: string;
  usageSlot: 'entrance' | 'interaction' | 'background' | 'global';
  supportsReducedMotion: boolean;
  defaultProps: Record<string, number | string | boolean>;
  propSchema: MotionPropDescriptor[];
}

export interface SectionMotionConfig {
  entrance: ImplementedMotionId;
  interaction: ImplementedMotionId | 'none';
  backgroundEffect: 'liquid-background' | 'morphing-shapes' | 'none';
  duration: number;
  delay: number;
  intensity: number;
  customProps: Record<string, number | string | boolean>;
}
