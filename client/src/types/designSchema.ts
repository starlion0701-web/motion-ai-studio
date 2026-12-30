import type { SectionMotionConfig } from './motion';

export type DesignStylePreset =
  | 'dark-futuristic'
  | 'cyber-luxury'
  | 'spatial-minimal'
  | 'neon-editorial';

export type SectionType =
  | 'hero'
  | 'features'
  | 'showcase'
  | 'marquee'
  | 'stats'
  | 'gallery'
  | 'pricing'
  | 'faq'
  | 'contact'
  | 'scene3d'
  | 'cta';

export type LayoutVariant = 'centered' | 'split-left' | 'split-right' | 'bento-grid';

export type Scene3DPreset =
  | 'torus-knot'
  | 'cyber-rings'
  | 'holo-cube'
  | 'neon-sphere'
  | 'metallic-capsule'
  | 'glb';

export interface Scene3DConfig {
  preset: Scene3DPreset;
  modelAssetId?: string;
  wireframe?: boolean;
  autoRotate?: boolean;
  speed?: number;
}

export interface DesignTheme {
  background: string;
  surface: string;
  deepAccent: string;
  primaryAccent: string;
  secondaryAccent: string;
  textPrimary: string;
  textMuted: string;
  fontDisplay: 'Space Grotesk' | 'Syne' | 'Inter';
  fontBody: 'Inter' | 'Space Grotesk';
  glassmorphism: boolean;
  borderRadius: 'sharp' | 'rounded' | 'pill';
}

export interface SectionItem {
  id: string;
  title: string;
  description: string;
  tag?: string;
  metric?: string;
  /** Optional comma-separated feature bullets (for pricing cards) */
  features?: string;
  assetId?: string;
}

export interface DesignSection {
  id: string;
  type: SectionType;
  name: string;
  visible: boolean;
  layout: LayoutVariant;
  eyebrow: string;
  headline: string;
  subheadline: string;
  ctaLabel?: string;
  ctaSecondaryLabel?: string;
  assetId?: string;
  scene3d?: Scene3DConfig;
  items: SectionItem[];
  motion: SectionMotionConfig;
  paddingY: 'compact' | 'normal' | 'spacious';
  surfaceTint?: string;
}

export interface DesignPage {
  id: string;
  name: string;
  slug: string;
  sections: DesignSection[];
}

export interface DesignResponsiveConfig {
  mobileStack: boolean;
  reduceParallaxOnMobile: boolean;
  hideCustomCursorOnTouch: boolean;
}

export interface DesignJSON {
  version: '1.0';
  meta: {
    title: string;
    tagline: string;
    stylePreset: DesignStylePreset;
    generatedBy: 'gemini-api' | 'demo-engine' | 'template';
  };
  theme: DesignTheme;
  pages: DesignPage[];
  globalMotion: {
    smoothScroll: boolean;
    cursorContext: boolean;
    intensity: 'subtle' | 'studio' | 'cinematic';
  };
  responsive: DesignResponsiveConfig;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  path: string;
  message: string;
  recoveredWith?: string;
}

export interface ValidationResult {
  valid: boolean;
  recovered: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  compiledDesign: DesignJSON;
}
