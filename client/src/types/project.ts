import type { DesignJSON, DesignStylePreset } from './designSchema';

export type AssetRole = 'hero' | 'feature' | 'gallery' | 'background' | 'logo' | 'model3d';

export interface ProjectAsset {
  id: string;
  name: string;
  mimeType: string;
  kind: 'image' | 'video' | 'model3d';
  size: number;
  role: AssetRole;
  createdAt: string;
  inlineUrl?: string;
}

export interface ConceptBrief {
  prompt: string;
  stylePreset: DesignStylePreset;
  targetAudience: string;
  referenceUrl: string;
  headlineIdea: string;
  primaryColor: string;
  secondaryColor: string;
  motionIntensity: 'subtle' | 'studio' | 'cinematic';
}

export interface ProjectMotionSettings {
  reducedMotionOverride: boolean;
  cursorContextEnabled: boolean;
  intensity: 'subtle' | 'studio' | 'cinematic';
}

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  concept: ConceptBrief;
  design: DesignJSON;
  assets: ProjectAsset[];
  motionSettings: ProjectMotionSettings;
  blenderScript?: string;
  createdAt: string;
  updatedAt: string;
}

export type StudioView = 'dashboard' | 'new-project' | 'editor' | 'motion-library' | 'studio-3d';
export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface ApiStatusInfo {
  checked: boolean;
  online: boolean;
  geminiConfigured: boolean;
  mode: 'live' | 'demo';
  model: string;
  message: string;
}
