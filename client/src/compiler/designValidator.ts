import type {
  DesignJSON,
  DesignPage,
  DesignSection,
  DesignStylePreset,
  DesignTheme,
  LayoutVariant,
  SectionItem,
  SectionType,
  ValidationIssue,
  ValidationResult,
} from '../types/designSchema';
import type { ImplementedMotionId, SectionMotionConfig } from '../types/motion';
import { isImplementedMotion } from '../motion/registry';

const ALLOWED_SECTION_TYPES = new Set<SectionType>([
  'hero',
  'features',
  'showcase',
  'marquee',
  'stats',
  'gallery',
  'pricing',
  'faq',
  'contact',
  'scene3d',
  'cta',
]);

const ALLOWED_3D_PRESETS = new Set([
  'torus-knot',
  'cyber-rings',
  'holo-cube',
  'neon-sphere',
  'metallic-capsule',
  'glb',
]);

const ALLOWED_LAYOUTS = new Set<LayoutVariant>([
  'centered',
  'split-left',
  'split-right',
  'bento-grid',
]);

const ALLOWED_STYLE_PRESETS = new Set<DesignStylePreset>([
  'dark-futuristic',
  'cyber-luxury',
  'spatial-minimal',
  'neon-editorial',
]);

const DEFAULT_THEME: DesignTheme = {
  background: '#06070c',
  surface: '#111524',
  deepAccent: '#1b1438',
  primaryAccent: '#8b5cf6',
  secondaryAccent: '#38bdf8',
  textPrimary: '#f8fafc',
  textMuted: '#94a3b8',
  fontDisplay: 'Space Grotesk',
  fontBody: 'Inter',
  glassmorphism: true,
  borderRadius: 'rounded',
};

const DEFAULT_MOTION: SectionMotionConfig = {
  entrance: 'staggered-scroll',
  interaction: 'tilt-3d',
  backgroundEffect: 'none',
  duration: 0.75,
  delay: 0.08,
  intensity: 0.8,
  customProps: {},
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
}

function asNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function sanitizeColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function buildFallbackSection(index: number): DesignSection {
  return {
    id: `sec-recovered-${index + 1}`,
    type: index === 0 ? 'hero' : 'features',
    name: index === 0 ? 'Hero Section' : `Section ${index + 1}`,
    visible: true,
    layout: index === 0 ? 'centered' : 'bento-grid',
    eyebrow: 'MOTION AI STUDIO',
    headline: 'Interactive Digital Experience',
    subheadline: '검증된 디자인 스키마로 자동 복구된 인터랙티브 섹션입니다.',
    ctaLabel: 'Explore Experience',
    items: [
      {
        id: `item-recovered-${index + 1}`,
        title: 'Realtime Motion Engine',
        description: '검증된 Motion Registry 기반으로 안전하게 렌더링됩니다.',
        tag: 'VERIFIED',
      },
    ],
    motion: {
      ...DEFAULT_MOTION,
      entrance: index === 0 ? 'text-mask-reveal' : 'staggered-scroll',
      backgroundEffect: index === 0 ? 'liquid-background' : 'none',
    },
    paddingY: 'normal',
  };
}

function validateMotion(
  raw: unknown,
  path: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  sectionType: SectionType
): SectionMotionConfig {
  const defaultEntrance: ImplementedMotionId =
    sectionType === 'hero'
      ? 'text-mask-reveal'
      : sectionType === 'marquee'
        ? 'infinite-marquee'
        : 'staggered-scroll';

  if (!isRecord(raw)) {
    warnings.push({
      severity: 'warning',
      path,
      message: 'motion 객체가 누락되어 기본 모션 설정을 적용했습니다.',
      recoveredWith: defaultEntrance,
    });
    return { ...DEFAULT_MOTION, entrance: defaultEntrance };
  }

  let entrance: ImplementedMotionId = defaultEntrance;
  if (raw.entrance !== undefined) {
    if (isImplementedMotion(raw.entrance)) {
      entrance = raw.entrance;
    } else {
      errors.push({
        severity: 'error',
        path: `${path}.entrance`,
        message: `지원되지 않거나 미구현 Motion Registry 항목("${String(raw.entrance)}")을 차단했습니다.`,
        recoveredWith: defaultEntrance,
      });
    }
  }

  let interaction: ImplementedMotionId | 'none' =
    sectionType === 'hero' || sectionType === 'cta' ? 'magnetic-button' : 'tilt-3d';
  if (raw.interaction !== undefined) {
    if (raw.interaction === 'none') {
      interaction = 'none';
    } else if (isImplementedMotion(raw.interaction)) {
      interaction = raw.interaction;
    } else {
      errors.push({
        severity: 'error',
        path: `${path}.interaction`,
        message: `등록되지 않은 인터랙션 효과("${String(raw.interaction)}")를 차단했습니다.`,
        recoveredWith: interaction,
      });
    }
  }

  let backgroundEffect: 'liquid-background' | 'morphing-shapes' | 'none' =
    sectionType === 'hero' ? 'liquid-background' : 'none';
  if (raw.backgroundEffect !== undefined) {
    if (
      raw.backgroundEffect === 'liquid-background' ||
      raw.backgroundEffect === 'morphing-shapes' ||
      raw.backgroundEffect === 'none'
    ) {
      backgroundEffect = raw.backgroundEffect;
    } else {
      errors.push({
        severity: 'error',
        path: `${path}.backgroundEffect`,
        message: `허용되지 않은 배경 모션("${String(raw.backgroundEffect)}")을 차단했습니다.`,
        recoveredWith: 'none',
      });
      backgroundEffect = 'none';
    }
  }

  const customProps: Record<string, number | string | boolean> = {};
  if (isRecord(raw.customProps)) {
    for (const [k, v] of Object.entries(raw.customProps)) {
      if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') {
        customProps[k] = v;
      }
    }
  }

  return {
    entrance,
    interaction,
    backgroundEffect,
    duration: asNumber(raw.duration, 0.75, 0.15, 3.0),
    delay: asNumber(raw.delay, 0.05, 0, 2.5),
    intensity: asNumber(raw.intensity, 0.8, 0.1, 1.5),
    customProps,
  };
}

function validateSection(
  raw: unknown,
  index: number,
  pagePath: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): DesignSection | null {
  const path = `${pagePath}.sections[${index}]`;
  if (!isRecord(raw)) {
    errors.push({
      severity: 'error',
      path,
      message: '섹션 데이터가 올바른 객체 형식이 아닙니다.',
      recoveredWith: 'Skipped invalid section',
    });
    return null;
  }

  const rawType = raw.type;
  if (typeof rawType !== 'string' || !ALLOWED_SECTION_TYPES.has(rawType as SectionType)) {
    errors.push({
      severity: 'error',
      path: `${path}.type`,
      message: `지원하지 않는 섹션 컴포넌트 타입("${String(rawType)}")이 차단되었습니다.`,
      recoveredWith: 'Blocked unsupported component',
    });
    return null;
  }

  const type = rawType as SectionType;
  let layout: LayoutVariant = 'centered';
  if (typeof raw.layout === 'string' && ALLOWED_LAYOUTS.has(raw.layout as LayoutVariant)) {
    layout = raw.layout as LayoutVariant;
  } else if (raw.layout !== undefined) {
    warnings.push({
      severity: 'warning',
      path: `${path}.layout`,
      message: `알 수 없는 레이아웃("${String(raw.layout)}")을 기본값으로 대체했습니다.`,
      recoveredWith: 'centered',
    });
  }

  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: SectionItem[] = rawItems
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .map((item, idx) => ({
      id: asString(item.id, `item-${index}-${idx + 1}`),
      title: asString(item.title, `항목 ${idx + 1}`),
      description: asString(item.description, ''),
      tag: typeof item.tag === 'string' ? item.tag : undefined,
      metric: typeof item.metric === 'string' ? item.metric : undefined,
      features: typeof item.features === 'string' ? item.features : undefined,
      assetId: typeof item.assetId === 'string' ? item.assetId : undefined,
    }));

  const raw3d = isRecord(raw.scene3d) ? raw.scene3d : null;
  const scene3d = raw3d
    ? {
        preset: (typeof raw3d.preset === 'string' && ALLOWED_3D_PRESETS.has(raw3d.preset)
          ? raw3d.preset
          : 'torus-knot') as DesignSection['scene3d'] extends infer T
          ? T extends { preset: infer P }
            ? P
            : never
          : never,
        modelAssetId: typeof raw3d.modelAssetId === 'string' ? raw3d.modelAssetId : undefined,
        wireframe: typeof raw3d.wireframe === 'boolean' ? raw3d.wireframe : false,
        autoRotate: typeof raw3d.autoRotate === 'boolean' ? raw3d.autoRotate : true,
        speed: asNumber(raw3d.speed, 1.0, 0.2, 3.0),
      }
    : undefined;

  const headline = asString(raw.headline, '');
  if (!headline) {
    warnings.push({
      severity: 'warning',
      path: `${path}.headline`,
      message: '필수 속성 headline이 비어 있어 기본 제목으로 복구했습니다.',
      recoveredWith: 'Untitled Section',
    });
  }

  const paddingY =
    raw.paddingY === 'compact' || raw.paddingY === 'normal' || raw.paddingY === 'spacious'
      ? raw.paddingY
      : 'normal';

  return {
    id: asString(raw.id, `sec-${type}-${index + 1}`),
    type,
    name: asString(raw.name, `${type.toUpperCase()} Section`),
    visible: typeof raw.visible === 'boolean' ? raw.visible : true,
    layout,
    eyebrow: asString(raw.eyebrow, type.toUpperCase()),
    headline: headline || 'Untitled Interactive Section',
    subheadline: typeof raw.subheadline === 'string' ? raw.subheadline : '',
    ctaLabel: typeof raw.ctaLabel === 'string' ? raw.ctaLabel : undefined,
    ctaSecondaryLabel:
      typeof raw.ctaSecondaryLabel === 'string' ? raw.ctaSecondaryLabel : undefined,
    assetId: typeof raw.assetId === 'string' ? raw.assetId : undefined,
    scene3d,
    items,
    motion: validateMotion(raw.motion, `${path}.motion`, errors, warnings, type),
    paddingY,
    surfaceTint: typeof raw.surfaceTint === 'string' ? raw.surfaceTint : undefined,
  };
}

/**
 * Validates raw JSON string or object produced by AI / User Editor.
 * - Blocks invalid root structure, unsupported components, and unregistered motion IDs
 * - Auto-recovers missing optional fields safely so the Renderer never crashes
 */
export function validateDesignJSON(input: unknown): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  let rawObj: unknown = input;
  if (typeof input === 'string') {
    try {
      rawObj = JSON.parse(input);
    } catch (e) {
      errors.push({
        severity: 'error',
        path: '$',
        message: `유효하지 않은 JSON 문법입니다: ${(e as Error).message}`,
        recoveredWith: 'Default safe blueprint',
      });
      return {
        valid: false,
        recovered: true,
        errors,
        warnings,
        compiledDesign: createSafeFallbackDesign(),
      };
    }
  }

  if (!isRecord(rawObj)) {
    errors.push({
      severity: 'error',
      path: '$',
      message: 'Design JSON 루트는 객체(Object)여야 합니다.',
      recoveredWith: 'Default safe blueprint',
    });
    return {
      valid: false,
      recovered: true,
      errors,
      warnings,
      compiledDesign: createSafeFallbackDesign(),
    };
  }

  // Meta validation
  const rawMeta = isRecord(rawObj.meta) ? rawObj.meta : {};
  if (!isRecord(rawObj.meta)) {
    warnings.push({
      severity: 'warning',
      path: '$.meta',
      message: 'meta 필드가 누락되어 기본 메타데이터로 복구했습니다.',
    });
  }

  const rawPreset = rawMeta.stylePreset;
  const stylePreset: DesignStylePreset =
    typeof rawPreset === 'string' && ALLOWED_STYLE_PRESETS.has(rawPreset as DesignStylePreset)
      ? (rawPreset as DesignStylePreset)
      : 'dark-futuristic';

  const generatedBy =
    rawMeta.generatedBy === 'gemini-api' ||
    rawMeta.generatedBy === 'demo-engine' ||
    rawMeta.generatedBy === 'template'
      ? rawMeta.generatedBy
      : 'demo-engine';

  // Theme validation
  const rawTheme = isRecord(rawObj.theme) ? rawObj.theme : {};
  if (!isRecord(rawObj.theme)) {
    warnings.push({
      severity: 'warning',
      path: '$.theme',
      message: 'theme 설정이 누락되어 Dark Futuristic 기본 팔레트를 적용했습니다.',
    });
  }

  const fontDisplay =
    rawTheme.fontDisplay === 'Space Grotesk' ||
    rawTheme.fontDisplay === 'Syne' ||
    rawTheme.fontDisplay === 'Inter'
      ? rawTheme.fontDisplay
      : DEFAULT_THEME.fontDisplay;

  const fontBody =
    rawTheme.fontBody === 'Inter' || rawTheme.fontBody === 'Space Grotesk'
      ? rawTheme.fontBody
      : DEFAULT_THEME.fontBody;

  const borderRadius =
    rawTheme.borderRadius === 'sharp' ||
    rawTheme.borderRadius === 'rounded' ||
    rawTheme.borderRadius === 'pill'
      ? rawTheme.borderRadius
      : DEFAULT_THEME.borderRadius;

  const theme: DesignTheme = {
    background: sanitizeColor(rawTheme.background, DEFAULT_THEME.background),
    surface: sanitizeColor(rawTheme.surface, DEFAULT_THEME.surface),
    deepAccent: sanitizeColor(rawTheme.deepAccent, DEFAULT_THEME.deepAccent),
    primaryAccent: sanitizeColor(rawTheme.primaryAccent, DEFAULT_THEME.primaryAccent),
    secondaryAccent: sanitizeColor(rawTheme.secondaryAccent, DEFAULT_THEME.secondaryAccent),
    textPrimary: sanitizeColor(rawTheme.textPrimary, DEFAULT_THEME.textPrimary),
    textMuted: sanitizeColor(rawTheme.textMuted, DEFAULT_THEME.textMuted),
    fontDisplay,
    fontBody,
    glassmorphism:
      typeof rawTheme.glassmorphism === 'boolean'
        ? rawTheme.glassmorphism
        : DEFAULT_THEME.glassmorphism,
    borderRadius,
  };

  // Pages & Sections validation
  const rawPages = Array.isArray(rawObj.pages) ? rawObj.pages : [];
  if (rawPages.length === 0) {
    errors.push({
      severity: 'error',
      path: '$.pages',
      message: '최소 1개 이상의 페이지 정의가 필요합니다.',
      recoveredWith: 'Default Home Page',
    });
  }

  const pages: DesignPage[] = rawPages
    .filter((p): p is Record<string, unknown> => isRecord(p))
    .map((rawPage, pIdx) => {
      const pagePath = `$.pages[${pIdx}]`;
      const rawSections = Array.isArray(rawPage.sections) ? rawPage.sections : [];
      const validSections = rawSections
        .map((sec, sIdx) => validateSection(sec, sIdx, pagePath, errors, warnings))
        .filter((s): s is DesignSection => s !== null);

      if (validSections.length === 0) {
        warnings.push({
          severity: 'warning',
          path: `${pagePath}.sections`,
          message: '유효한 섹션이 없어 안전한 기본 Hero 섹션을 자동 생성했습니다.',
        });
        validSections.push(buildFallbackSection(0));
      }

      return {
        id: asString(rawPage.id, `page-${pIdx + 1}`),
        name: asString(rawPage.name, pIdx === 0 ? 'Home' : `Page ${pIdx + 1}`),
        slug: asString(rawPage.slug, pIdx === 0 ? '/' : `/page-${pIdx + 1}`),
        sections: validSections,
      };
    });

  if (pages.length === 0) {
    pages.push({
      id: 'page-home',
      name: 'Home',
      slug: '/',
      sections: [buildFallbackSection(0)],
    });
  }

  const rawGlobalMotion = isRecord(rawObj.globalMotion) ? rawObj.globalMotion : {};
  const intensity =
    rawGlobalMotion.intensity === 'subtle' ||
    rawGlobalMotion.intensity === 'studio' ||
    rawGlobalMotion.intensity === 'cinematic'
      ? rawGlobalMotion.intensity
      : 'studio';

  const rawResponsive = isRecord(rawObj.responsive) ? rawObj.responsive : {};

  const compiledDesign: DesignJSON = {
    version: '1.0',
    meta: {
      title: asString(rawMeta.title, 'Untitled Motion Site'),
      tagline: asString(rawMeta.tagline, 'Crafted with MOTION AI STUDIO'),
      stylePreset,
      generatedBy,
    },
    theme,
    pages,
    globalMotion: {
      smoothScroll:
        typeof rawGlobalMotion.smoothScroll === 'boolean'
          ? rawGlobalMotion.smoothScroll
          : true,
      cursorContext:
        typeof rawGlobalMotion.cursorContext === 'boolean'
          ? rawGlobalMotion.cursorContext
          : true,
      intensity,
    },
    responsive: {
      mobileStack:
        typeof rawResponsive.mobileStack === 'boolean' ? rawResponsive.mobileStack : true,
      reduceParallaxOnMobile:
        typeof rawResponsive.reduceParallaxOnMobile === 'boolean'
          ? rawResponsive.reduceParallaxOnMobile
          : true,
      hideCustomCursorOnTouch:
        typeof rawResponsive.hideCustomCursorOnTouch === 'boolean'
          ? rawResponsive.hideCustomCursorOnTouch
          : true,
    },
  };

  return {
    valid: errors.length === 0,
    recovered: errors.length > 0 || warnings.length > 0,
    errors,
    warnings,
    compiledDesign,
  };
}

export function createSafeFallbackDesign(title = 'Motion Experience'): DesignJSON {
  return {
    version: '1.0',
    meta: {
      title,
      tagline: 'Interactive Web Experience',
      stylePreset: 'dark-futuristic',
      generatedBy: 'demo-engine',
    },
    theme: { ...DEFAULT_THEME },
    pages: [
      {
        id: 'page-home',
        name: 'Home',
        slug: '/',
        sections: [buildFallbackSection(0)],
      },
    ],
    globalMotion: {
      smoothScroll: true,
      cursorContext: true,
      intensity: 'studio',
    },
    responsive: {
      mobileStack: true,
      reduceParallaxOnMobile: true,
      hideCustomCursorOnTouch: true,
    },
  };
}
