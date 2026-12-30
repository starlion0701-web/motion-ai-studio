import type { DesignJSON, DesignTheme } from '../types/designSchema';
import { validateDesignJSON } from '../compiler/designValidator';

export interface VibePack {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  previewColors: [string, string, string];
  theme: DesignTheme;
  recommendedChoreography: ChoreographyId;
}

export type ChoreographyId = 'calm-business' | 'balanced-studio' | 'cinematic-wow';

export interface ChoreographyPreset {
  id: ChoreographyId;
  name: string;
  subtitle: string;
  intensity: 'subtle' | 'studio' | 'cinematic';
}

export const CHOREOGRAPHY_PRESETS: ChoreographyPreset[] = [
  {
    id: 'calm-business',
    name: '차분한 비즈니스',
    subtitle: '신뢰감 있고 과하지 않은 깔끔한 등장',
    intensity: 'subtle',
  },
  {
    id: 'balanced-studio',
    name: '세련된 스튜디오',
    subtitle: '마스크 리빌·3D 틸트·패럴랙스의 조화',
    intensity: 'studio',
  },
  {
    id: 'cinematic-wow',
    name: '화려한 시네마틱',
    subtitle: '3D 셰이더·스플릿 타이포·컨페티 풀연출',
    intensity: 'cinematic',
  },
];

export const VIBE_PACKS: VibePack[] = [
  {
    id: 'vibe-neon-purple',
    name: '딥 퍼플 네온',
    subtitle: '미래지향 크리에이티브 스튜디오',
    badge: '인기',
    previewColors: ['#06070c', '#8b5cf6', '#38bdf8'],
    recommendedChoreography: 'cinematic-wow',
    theme: {
      background: '#06070c',
      surface: '#101423',
      deepAccent: '#1c1238',
      primaryAccent: '#8b5cf6',
      secondaryAccent: '#38bdf8',
      textPrimary: '#f8fafc',
      textMuted: '#94a3b8',
      fontDisplay: 'Space Grotesk',
      fontBody: 'Inter',
      glassmorphism: true,
      borderRadius: 'rounded',
    },
  },
  {
    id: 'vibe-obsidian-gold',
    name: '옵시디언 골드 럭셔리',
    subtitle: '고급 브랜드·하이엔드 서비스',
    badge: '럭셔리',
    previewColors: ['#090807', '#eab308', '#f59e0b'],
    recommendedChoreography: 'balanced-studio',
    theme: {
      background: '#090807',
      surface: '#171411',
      deepAccent: '#261e12',
      primaryAccent: '#eab308',
      secondaryAccent: '#fbbf24',
      textPrimary: '#fafaf9',
      textMuted: '#a8a29e',
      fontDisplay: 'Syne',
      fontBody: 'Inter',
      glassmorphism: true,
      borderRadius: 'sharp',
    },
  },
  {
    id: 'vibe-emerald-saas',
    name: '에메랄드 AI 테크',
    subtitle: '신뢰감 있는 첨단 IT·SaaS',
    badge: '테크',
    previewColors: ['#050b0e', '#10b981', '#06b6d4'],
    recommendedChoreography: 'balanced-studio',
    theme: {
      background: '#050b0e',
      surface: '#0c1820',
      deepAccent: '#0d292a',
      primaryAccent: '#10b981',
      secondaryAccent: '#06b6d4',
      textPrimary: '#f0fdf4',
      textMuted: '#94a3b8',
      fontDisplay: 'Space Grotesk',
      fontBody: 'Inter',
      glassmorphism: true,
      borderRadius: 'rounded',
    },
  },
  {
    id: 'vibe-sunset-editorial',
    name: '선셋 로즈 에디토리얼',
    subtitle: '감각적인 매거진·패션·라이프스타일',
    badge: '트렌디',
    previewColors: ['#0d070c', '#f43f5e', '#fb923c'],
    recommendedChoreography: 'cinematic-wow',
    theme: {
      background: '#0d070c',
      surface: '#1b111a',
      deepAccent: '#2e1424',
      primaryAccent: '#f43f5e',
      secondaryAccent: '#fb923c',
      textPrimary: '#fff1f2',
      textMuted: '#fda4af',
      fontDisplay: 'Syne',
      fontBody: 'Inter',
      glassmorphism: true,
      borderRadius: 'pill',
    },
  },
  {
    id: 'vibe-mono-minimal',
    name: '모노크롬 프로 미니멀',
    subtitle: '차분하고 정돈된 전문 기업·컨설팅',
    badge: '깔끔',
    previewColors: ['#090a0d', '#e2e8f0', '#60a5fa'],
    recommendedChoreography: 'calm-business',
    theme: {
      background: '#090a0d',
      surface: '#14171f',
      deepAccent: '#1c212e',
      primaryAccent: '#3b82f6',
      secondaryAccent: '#93c5fd',
      textPrimary: '#f8fafc',
      textMuted: '#94a3b8',
      fontDisplay: 'Inter',
      fontBody: 'Inter',
      glassmorphism: false,
      borderRadius: 'rounded',
    },
  },
  {
    id: 'vibe-hyper-cyan',
    name: '하이퍼 시안 사이버',
    subtitle: '강렬한 몰입감·게임·3D 쇼케이스',
    badge: '임팩트',
    previewColors: ['#040712', '#00e5ff', '#c084fc'],
    recommendedChoreography: 'cinematic-wow',
    theme: {
      background: '#040712',
      surface: '#0c1228',
      deepAccent: '#181442',
      primaryAccent: '#00e5ff',
      secondaryAccent: '#c084fc',
      textPrimary: '#ecfeff',
      textMuted: '#94a3b8',
      fontDisplay: 'Space Grotesk',
      fontBody: 'Inter',
      glassmorphism: true,
      borderRadius: 'sharp',
    },
  },
];

/**
 * Automatically harmonizes motion entrance, interaction, background, and staggered timeline timing
 * across EVERY section in the project with a single click.
 */
export function applyAutoChoreography(
  design: DesignJSON,
  presetId: ChoreographyId
): DesignJSON {
  const next: DesignJSON = JSON.parse(JSON.stringify(design));
  const preset = CHOREOGRAPHY_PRESETS.find((p) => p.id === presetId) ?? CHOREOGRAPHY_PRESETS[1];
  next.globalMotion.intensity = preset.intensity;
  next.globalMotion.cursorContext = presetId !== 'calm-business';

  for (const page of next.pages) {
    page.sections = page.sections.map((sec, idx) => {
      const delay = Number(Math.min(1.2, idx * 0.12).toFixed(2));

      if (presetId === 'calm-business') {
        return {
          ...sec,
          motion: {
            ...sec.motion,
            entrance:
              sec.type === 'marquee'
                ? 'infinite-marquee'
                : sec.type === 'hero'
                  ? 'text-mask-reveal'
                  : 'staggered-scroll',
            interaction: sec.type === 'hero' || sec.type === 'cta' ? 'magnetic-button' : 'tilt-3d',
            backgroundEffect: sec.type === 'hero' ? 'morphing-shapes' : 'none',
            duration: 0.65,
            delay,
            intensity: 0.5,
            customProps: { ...sec.motion.customProps, maxTilt: 8, strength: 0.22 },
          },
        };
      }

      if (presetId === 'cinematic-wow') {
        return {
          ...sec,
          motion: {
            ...sec.motion,
            entrance:
              sec.type === 'marquee'
                ? 'infinite-marquee'
                : sec.type === 'hero'
                  ? 'split-text'
                  : sec.type === 'showcase'
                    ? 'controlled-parallax'
                    : sec.type === 'gallery'
                      ? 'horizontal-scroll'
                      : 'staggered-scroll',
            interaction:
              sec.type === 'cta'
                ? 'confetti'
                : sec.type === 'showcase'
                  ? 'rubber-band'
                  : sec.type === 'hero'
                    ? 'magnetic-button'
                    : 'tilt-3d',
            backgroundEffect:
              sec.type === 'hero'
                ? 'liquid-background'
                : sec.type === 'cta' || sec.type === 'features'
                  ? 'morphing-shapes'
                  : 'none',
            duration: 0.9,
            delay,
            intensity: 1.1,
            customProps: { ...sec.motion.customProps, maxTilt: 16, glare: true, strength: 0.42 },
          },
        };
      }

      // balanced-studio
      return {
        ...sec,
        motion: {
          ...sec.motion,
          entrance:
            sec.type === 'marquee'
              ? 'infinite-marquee'
              : sec.type === 'hero'
                ? 'text-mask-reveal'
                : sec.type === 'showcase'
                  ? 'controlled-parallax'
                  : 'staggered-scroll',
          interaction:
            sec.type === 'cta'
              ? 'confetti'
              : sec.type === 'hero'
                ? 'magnetic-button'
                : 'tilt-3d',
          backgroundEffect:
            sec.type === 'hero' ? 'liquid-background' : sec.type === 'cta' ? 'morphing-shapes' : 'none',
          duration: 0.78,
          delay,
          intensity: 0.85,
          customProps: { ...sec.motion.customProps, maxTilt: 12, glare: true, strength: 0.34 },
        },
      };
    });
  }

  return validateDesignJSON(next).compiledDesign;
}

export function applyVibePackToDesign(design: DesignJSON, pack: VibePack): DesignJSON {
  const themed: DesignJSON = {
    ...JSON.parse(JSON.stringify(design)),
    theme: { ...pack.theme },
  };
  return applyAutoChoreography(themed, pack.recommendedChoreography);
}

/**
 * Smart deterministic fallback when Gemini backend is offline,
 * interpreting natural Korean instructions into immediate cohesive visual changes.
 */
export function applyLocalAiRevision(design: DesignJSON, instruction: string): DesignJSON {
  const lower = instruction.toLowerCase();
  let next: DesignJSON = JSON.parse(JSON.stringify(design));

  if (lower.includes('골드') || lower.includes('고급') || lower.includes('럭셔리') || lower.includes('프리미엄')) {
    next = applyVibePackToDesign(next, VIBE_PACKS[1]);
  } else if (lower.includes('초록') || lower.includes('에메랄드') || lower.includes('테크') || lower.includes('신뢰')) {
    next = applyVibePackToDesign(next, VIBE_PACKS[2]);
  } else if (lower.includes('핑크') || lower.includes('로즈') || lower.includes('따뜻') || lower.includes('감성') || lower.includes('트렌디')) {
    next = applyVibePackToDesign(next, VIBE_PACKS[3]);
  } else if (lower.includes('깔끔') || lower.includes('미니멀') || lower.includes('차분') || lower.includes('단순')) {
    next = applyVibePackToDesign(next, VIBE_PACKS[4]);
  } else if (lower.includes('시안') || lower.includes('사이버') || lower.includes('강렬') || lower.includes('화려')) {
    next = applyVibePackToDesign(next, VIBE_PACKS[5]);
  } else if (lower.includes('다른 스타일') || lower.includes('변신') || lower.includes('새롭게')) {
    const others = VIBE_PACKS.filter((p) => p.theme.primaryAccent !== next.theme.primaryAccent);
    const pick = others[Math.floor(Math.random() * others.length)] ?? VIBE_PACKS[0];
    next = applyVibePackToDesign(next, pick);
  }

  if (lower.includes('역동') || lower.includes('화려') || lower.includes('생동')) {
    next = applyAutoChoreography(next, 'cinematic-wow');
  } else if (lower.includes('차분') || lower.includes('절제') || lower.includes('조용')) {
    next = applyAutoChoreography(next, 'calm-business');
  }

  if (lower.includes('후기') || lower.includes('리뷰') || lower.includes('고객')) {
    const home = next.pages[0];
    if (home && !home.sections.some((s) => s.id.includes('reviews'))) {
      home.sections.splice(Math.max(1, home.sections.length - 1), 0, {
        id: `sec-reviews-${Date.now().toString(36)}`,
        type: 'features',
        name: '고객 후기 & 추천사',
        visible: true,
        layout: 'bento-grid',
        eyebrow: '고객 후기',
        headline: '실제 고객이 경험한 생생한 변화',
        subheadline: '신뢰할 수 있는 파트너와 고객들의 목소리를 확인해 보세요.',
        items: [
          { id: 'rv-1', title: '김서연 디렉터', description: '브랜드 사이트 공개 직후 문의 전환율이 2배 이상 늘었습니다.', tag: '★★★★★', metric: '+210%' },
          { id: 'rv-2', title: '박준호 대표', description: '디자인 전문 인력 없이도 에이전시급 모션 퀄리티를 완성했습니다.', tag: '★★★★★', metric: '10분 완성' },
          { id: 'rv-3', title: '이지민 마케터', description: '모바일에서도 부드럽게 작동해 고객 반응이 폭발적이었습니다.', tag: '★★★★★', metric: '99% 만족' },
        ],
        motion: {
          entrance: 'staggered-scroll',
          interaction: 'tilt-3d',
          backgroundEffect: 'none',
          duration: 0.75,
          delay: 0.2,
          intensity: 0.85,
          customProps: { maxTilt: 12, glare: true },
        },
        paddingY: 'normal',
      });
    }
  }

  if (lower.includes('가격') || lower.includes('요금') || lower.includes('플랜')) {
    const home = next.pages[0];
    if (home && !home.sections.some((s) => s.id.includes('pricing'))) {
      home.sections.splice(Math.max(1, home.sections.length - 1), 0, {
        id: `sec-pricing-${Date.now().toString(36)}`,
        type: 'stats',
        name: '요금제 안내',
        visible: true,
        layout: 'bento-grid',
        eyebrow: '합리적인 플랜',
        headline: '비즈니스 규모에 맞는 투명한 요금제',
        subheadline: '부담 없이 시작하고 성장에 맞춰 언제든 확장할 수 있습니다.',
        items: [
          { id: 'pr-1', title: '스타터 플랜', description: '개인·소규모 브랜드를 위한 핵심 기능 포함', tag: '기본', metric: '무료 시작' },
          { id: 'pr-2', title: '프로 스튜디오', description: '전체 22종 모션·커스텀 도메인·무제한 편집', tag: '추천', metric: '월 29,000원' },
          { id: 'pr-3', title: '엔터프라이즈', description: '전담 디자인 컨설팅·맞춤 API·클라우드 연동', tag: '기업용', metric: '맞춤 견적' },
        ],
        motion: {
          entrance: 'staggered-scroll',
          interaction: 'tilt-3d',
          backgroundEffect: 'morphing-shapes',
          duration: 0.75,
          delay: 0.25,
          intensity: 0.85,
          customProps: { maxTilt: 12, glare: true },
        },
        paddingY: 'normal',
      });
    }
  }

  return validateDesignJSON(next).compiledDesign;
}
