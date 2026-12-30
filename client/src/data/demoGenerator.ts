import type { DesignJSON, DesignStylePreset, DesignTheme } from '../types/designSchema';
import type { ConceptBrief, ProjectAsset } from '../types/project';
import { validateDesignJSON } from '../compiler/designValidator';

const STYLE_THEMES: Record<DesignStylePreset, Partial<DesignTheme>> = {
  'dark-futuristic': {
    background: '#06070c',
    surface: '#101423',
    deepAccent: '#1a1238',
    fontDisplay: 'Space Grotesk',
    fontBody: 'Inter',
    glassmorphism: true,
    borderRadius: 'rounded',
  },
  'cyber-luxury': {
    background: '#050811',
    surface: '#0e1526',
    deepAccent: '#161b3a',
    fontDisplay: 'Space Grotesk',
    fontBody: 'Inter',
    glassmorphism: true,
    borderRadius: 'sharp',
  },
  'spatial-minimal': {
    background: '#090a10',
    surface: '#131622',
    deepAccent: '#1e1b36',
    fontDisplay: 'Inter',
    fontBody: 'Inter',
    glassmorphism: true,
    borderRadius: 'rounded',
  },
  'neon-editorial': {
    background: '#08060e',
    surface: '#151024',
    deepAccent: '#241440',
    fontDisplay: 'Syne',
    fontBody: 'Inter',
    glassmorphism: true,
    borderRadius: 'pill',
  },
};

function extractKeywords(prompt: string): string[] {
  const cleaned = prompt
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const unique = Array.from(new Set(cleaned)).slice(0, 6);
  if (unique.length >= 4) return unique;
  return [...unique, '모션 AI 엔진', '3D 인터랙션', '실시간 셰이더', '글래스모피즘'].slice(0, 6);
}

function buildDomainCopy(projectName: string, concept: ConceptBrief) {
  const lower = concept.prompt.toLowerCase();
  const isPortfolio =
    lower.includes('포트폴리오') ||
    lower.includes('portfolio') ||
    lower.includes('스튜디오') ||
    lower.includes('studio') ||
    lower.includes('에이전시');
  const isProduct =
    lower.includes('제품') ||
    lower.includes('브랜드') ||
    lower.includes('하드웨어') ||
    lower.includes('패션') ||
    lower.includes('런칭');

  const headline =
    concept.headlineIdea.trim() ||
    (isPortfolio
      ? `${projectName} — 시네마틱 디지털 경험을 설계합니다`
      : isProduct
        ? `${projectName} — 중력을 넘어선 새로운 디자인`
        : `${projectName} — 차세대 인터랙티브 AI 웹 경험`);

  const subheadline =
    concept.prompt.trim().length > 10
      ? concept.prompt.trim()
      : `${projectName}의 핵심 비전을 실시간 WebGL 셰이더, 정교한 타이포그래피, 물리 기반 인터랙션으로 구현한 웹사이트입니다.`;

  const featureCards = isPortfolio
    ? [
        {
          id: 'feat-1',
          title: '인터랙티브 아트 디렉션',
          description: '브랜드 스토리를 3D 공간과 키네틱 타이포그래피로 생동감 있게 시각화합니다.',
          tag: '디렉션',
          metric: '60 FPS',
        },
        {
          id: 'feat-2',
          title: '실시간 WebGL 시스템',
          description: 'Three.js 셰이더와 커스텀 포인터 물리 엔진을 브라우저에 최적화합니다.',
          tag: 'WEBGL',
          metric: 'GPU 가속',
        },
        {
          id: 'feat-3',
          title: '촉각적 마이크로 인터랙션',
          description: '마그네틱 자석 버튼과 3D 틸트 피드백으로 모든 클릭을 인상 깊게 만듭니다.',
          tag: '모션',
          metric: '스프링 UI',
        },
      ]
    : isProduct
      ? [
          {
            id: 'feat-1',
            title: '입체 비주얼 쇼케이스',
            description: '제품의 디테일과 질감을 3D 틸트와 스페큘러 반사광으로 강조합니다.',
            tag: '디자인',
            metric: '4K 대응',
          },
          {
            id: 'feat-2',
            title: '몰입형 런칭 스토리',
            description: '스크롤 패럴랙스와 마스크 리빌로 시네마틱한 스토리텔링을 제공합니다.',
            tag: '스토리',
            metric: '0.8초 리빌',
          },
          {
            id: 'feat-3',
            title: '전환을 이끄는 인터랙션',
            description: '마그네틱 CTA와 축하 컨페티 폭죽으로 사용자 참여를 극대화합니다.',
            tag: '액션',
            metric: '+38% 참여',
          },
        ]
      : [
          {
            id: 'feat-1',
            title: 'AI 자동 설계 컴파일러',
            description: '입력된 컨셉과 타깃 사용자를 분석해 섹션과 모션 시스템을 자동 설계합니다.',
            tag: 'AI 코어',
            metric: 'JSON v1.0',
          },
          {
            id: 'feat-2',
            title: '22종 모션 레지스트리',
            description: '검증된 22가지 실시간 인터랙션 컴포넌트를 코드 없이 자유롭게 조합합니다.',
            tag: '레지스트리',
            metric: '22종 라이브',
          },
          {
            id: 'feat-3',
            title: '반응형 · 접근성 최적화',
            description: '모바일·데스크톱 반응형과 모션 줄이기 설정을 완벽하게 지원합니다.',
            tag: '품질',
            metric: '완벽 대응',
          },
        ];

  return { headline, subheadline, featureCards };
}

export function generateDemoDesign(
  projectName: string,
  concept: ConceptBrief,
  assets: ProjectAsset[]
): DesignJSON {
  const styleDefaults = STYLE_THEMES[concept.stylePreset] ?? STYLE_THEMES['dark-futuristic'];
  const { headline, subheadline, featureCards } = buildDomainCopy(projectName, concept);
  const keywords = extractKeywords(`${projectName} ${concept.prompt}`);

  const heroAsset =
    assets.find((a) => a.role === 'hero' || a.role === 'background') ?? assets[0];
  const showcaseAsset =
    assets.find((a) => a.role === 'feature' && a.id !== heroAsset?.id) ??
    assets.find((a) => a.id !== heroAsset?.id) ??
    heroAsset;
  const galleryAssets = assets.filter((a) => a.kind === 'image');

  const intensityMultiplier =
    concept.motionIntensity === 'subtle'
      ? 0.55
      : concept.motionIntensity === 'cinematic'
        ? 1.15
        : 0.85;

  const rawDesign: DesignJSON = {
    version: '1.0',
    meta: {
      title: projectName,
      tagline: concept.targetAudience
        ? `${concept.targetAudience}을 위한 인터랙티브 웹사이트`
        : 'MOTION AI STUDIO 자동 생성 프로젝트',
      stylePreset: concept.stylePreset,
      generatedBy: 'demo-engine',
    },
    theme: {
      background: styleDefaults.background ?? '#06070c',
      surface: styleDefaults.surface ?? '#101423',
      deepAccent: styleDefaults.deepAccent ?? '#1a1238',
      primaryAccent: concept.primaryColor || '#8b5cf6',
      secondaryAccent: concept.secondaryColor || '#38bdf8',
      textPrimary: '#f8fafc',
      textMuted: '#94a3b8',
      fontDisplay: styleDefaults.fontDisplay ?? 'Space Grotesk',
      fontBody: styleDefaults.fontBody ?? 'Inter',
      glassmorphism: styleDefaults.glassmorphism ?? true,
      borderRadius: styleDefaults.borderRadius ?? 'rounded',
    },
    pages: [
      {
        id: 'page-home',
        name: '홈',
        slug: '/',
        sections: [
          {
            id: 'sec-hero',
            type: 'hero',
            name: '히어로 섹션',
            visible: true,
            layout: heroAsset ? 'split-right' : 'centered',
            eyebrow: concept.targetAudience || '인터랙티브 모션 스튜디오',
            headline,
            subheadline,
            ctaLabel: '인터랙션 체험 시작',
            ctaSecondaryLabel: concept.referenceUrl ? '참고 스타일 반영됨' : '모션 살펴보기',
            assetId: heroAsset?.id,
            items: [
              { id: 'hero-badge-1', title: '실시간 WebGL', description: '3D 리퀴드 셰이더', tag: '라이브' },
              { id: 'hero-badge-2', title: '마그네틱 UI', description: '커서 물리 반응', tag: '물리' },
            ],
            motion: {
              entrance: 'text-mask-reveal',
              interaction: 'magnetic-button',
              backgroundEffect: 'liquid-background',
              duration: 0.9,
              delay: 0.05,
              intensity: intensityMultiplier,
              customProps: { speed: 1.0, distortion: 0.55 },
            },
            paddingY: 'spacious',
          },
          {
            id: 'sec-marquee',
            type: 'marquee',
            name: '무한 키워드 배너',
            visible: true,
            layout: 'centered',
            eyebrow: '브랜드 핵심 키워드',
            headline: '키네틱 키워드 스트림',
            subheadline: '',
            items: keywords.map((kw, idx) => ({
              id: `mk-${idx + 1}`,
              title: kw,
              description: '',
            })),
            motion: {
              entrance: 'infinite-marquee',
              interaction: 'none',
              backgroundEffect: 'none',
              duration: 0.6,
              delay: 0.15,
              intensity: intensityMultiplier,
              customProps: { speed: 20, pauseOnHover: true },
            },
            paddingY: 'compact',
          },
          {
            id: 'sec-features',
            type: 'features',
            name: '3D 인터랙티브 특징',
            visible: true,
            layout: 'bento-grid',
            eyebrow: '핵심 아키텍처',
            headline: '모든 픽셀에 살아 있는 인터랙션 설계',
            subheadline: '각 카드 위에 마우스를 올려 3D 틸트와 스페큘러 반사광을 확인하세요.',
            items: featureCards.map((card, idx) => ({
              ...card,
              assetId: galleryAssets[idx]?.id,
            })),
            motion: {
              entrance: 'staggered-scroll',
              interaction: 'tilt-3d',
              backgroundEffect: 'morphing-shapes',
              duration: 0.75,
              delay: 0.25,
              intensity: intensityMultiplier,
              customProps: { maxTilt: 14, glare: true },
            },
            paddingY: 'normal',
          },
          {
            id: 'sec-showcase',
            type: 'showcase',
            name: '패럴랙스 & 탄성 쇼케이스',
            visible: true,
            layout: 'split-left',
            eyebrow: '촉각 인터랙션',
            headline: '물리 기반 비주얼 스토리텔링',
            subheadline:
              '업로드한 이미지·영상과 직접 끌어당길 수 있는 러버밴드 효과, 스크롤 패럴랙스가 결합됩니다.',
            ctaLabel: '축하 폭죽 테스트',
            assetId: showcaseAsset?.id,
            items: [
              {
                id: 'sh-1',
                title: '드래그 & 스프링 복원',
                description: '쇼케이스 비주얼을 직접 끌어당겨 탄성 복원을 체험해 보세요.',
                tag: '러버밴드',
              },
              {
                id: 'sh-2',
                title: '실시간 에셋 교체',
                description: '좌측 에셋 탭에서 클릭 한 번으로 이미지를 바꿀 수 있습니다.',
                tag: '실시간',
              },
            ],
            motion: {
              entrance: 'controlled-parallax',
              interaction: 'rubber-band',
              backgroundEffect: 'none',
              duration: 0.8,
              delay: 0.35,
              intensity: intensityMultiplier,
              customProps: { depth: 36 },
            },
            paddingY: 'normal',
          },
          {
            id: 'sec-scene3d',
            type: 'scene3d',
            name: '실시간 3D 모델 뷰어',
            visible: true,
            layout: 'split-right',
            eyebrow: 'BLENDER · THREE.JS 3D',
            headline: '마우스로 직접 돌려보는 실시간 3D 오브제',
            subheadline:
              '드래그해서 360도 회전하고 확대해 보세요. Blender에서 추출한 .glb 파일도 그대로 교체할 수 있습니다.',
            ctaLabel: '3D 스튜디오에서 커스텀',
            scene3d: {
              preset: 'torus-knot',
              wireframe: false,
              autoRotate: true,
              speed: 1.0,
            },
            items: [],
            motion: {
              entrance: 'staggered-scroll',
              interaction: 'magnetic-button',
              backgroundEffect: 'none',
              duration: 0.75,
              delay: 0.3,
              intensity: intensityMultiplier,
              customProps: {},
            },
            paddingY: 'normal',
          },
          {
            id: 'sec-pricing',
            type: 'pricing',
            name: '요금제 플랜 (월/연 토글)',
            visible: true,
            layout: 'bento-grid',
            eyebrow: '투명한 요금제',
            headline: '성장에 맞춰 선택하는 유연한 플랜',
            subheadline: '월간/연간 토글을 눌러 20% 연간 할인 가격을 바로 비교해 보세요.',
            items: [
              {
                id: 'pr-1',
                title: '스타터',
                description: '개인 브랜드 및 포트폴리오 시작에 적합',
                tag: '입문',
                metric: '29000',
                features: '반응형 인터랙티브 사이트,기본 22종 모션 적용,HTML 즉시 내보내기',
              },
              {
                id: 'pr-2',
                title: '프로 스튜디오',
                description: '성장하는 팀과 에이전시를 위한 베스트 플랜',
                tag: '인기 추천',
                metric: '79000',
                features: 'AI 이미지·3D 무제한 생성,Blender GLB 3D 씬 연동,React/Vite 전체 소스 ZIP,맞춤 문의·예약 폼',
              },
              {
                id: 'pr-3',
                title: '엔터프라이즈',
                description: '대규모 브랜드 캠페인 및 전담 커스텀 구축',
                tag: '기업용',
                metric: '199000',
                features: '전담 AI 크리에이티브 디렉팅,Supabase 클라우드 팀 동기화,Cloud Run 원클릭 배포 지원',
              },
            ],
            motion: {
              entrance: 'staggered-scroll',
              interaction: 'tilt-3d',
              backgroundEffect: 'none',
              duration: 0.75,
              delay: 0.35,
              intensity: intensityMultiplier,
              customProps: { maxTilt: 10, glare: true },
            },
            paddingY: 'normal',
          },
          {
            id: 'sec-faq',
            type: 'faq',
            name: '자주 묻는 질문 (FAQ)',
            visible: true,
            layout: 'centered',
            eyebrow: 'FAQ 안내',
            headline: '궁금한 점을 빠르게 확인하세요',
            subheadline: '질문을 클릭하면 상세 답변이 부드럽게 펼쳐집니다.',
            items: [
              {
                id: 'faq-1',
                title: '코딩이나 디자인 지식이 없어도 웹사이트를 수정할 수 있나요?',
                description: '네! 편집기 상단의 AI 자동 수정 바에 말로 지시하거나, 화면의 글자를 직접 클릭해서 바로 수정할 수 있습니다.',
              },
              {
                id: 'faq-2',
                title: 'Blender로 만든 3D 모델을 웹사이트에 바로 올릴 수 있나요?',
                description: '가능합니다. 상단 3D·Codex 허브에서 .glb/.gltf 파일을 업로드하거나 AI가 생성한 Blender Python(.py) 스크립트로 3D 에셋을 제작해 바로 삽입할 수 있습니다.',
              },
              {
                id: 'faq-3',
                title: '완성된 웹사이트를 실제 서버에 배포할 수 있나요?',
                description: '단일 HTML 다운로드뿐만 아니라 React + Vite + Dockerfile 전체 프로젝트 ZIP을 내려받아 Cloud Run이나 Vercel에 즉시 배포할 수 있습니다.',
              },
            ],
            motion: {
              entrance: 'staggered-scroll',
              interaction: 'none',
              backgroundEffect: 'none',
              duration: 0.7,
              delay: 0.4,
              intensity: intensityMultiplier,
              customProps: {},
            },
            paddingY: 'normal',
          },
          {
            id: 'sec-contact',
            type: 'contact',
            name: '실시간 문의 · 예약 폼',
            visible: true,
            layout: 'centered',
            eyebrow: '프로젝트 문의',
            headline: `${projectName}와 함께 시작해 보세요`,
            subheadline: '아래 폼을 작성해 제출하면 실제로 접수 확인 인터랙션이 작동합니다.',
            ctaLabel: '상담 · 예약 신청하기',
            items: [],
            motion: {
              entrance: 'split-text',
              interaction: 'confetti',
              backgroundEffect: 'morphing-shapes',
              duration: 0.8,
              delay: 0.45,
              intensity: intensityMultiplier,
              customProps: { particleCount: 60 },
            },
            paddingY: 'normal',
          },
        ],
      },
      {
        id: 'page-pricing',
        name: '요금제 · FAQ',
        slug: '/pricing',
        sections: [
          {
            id: 'sec-p2-pricing',
            type: 'pricing',
            name: '요금제 상세 비교',
            visible: true,
            layout: 'bento-grid',
            eyebrow: '플랜 & 가격',
            headline: `${projectName} 멤버십 플랜`,
            subheadline: '연간 결제 선택 시 20% 할인된 금액으로 모든 프리미엄 기능을 이용할 수 있습니다.',
            items: [
              { id: 'p2-1', title: '스타터', description: '개인·초기 프로젝트용', tag: '기본', metric: '29000', features: '22종 모션 효과,HTML 내보내기,모바일 반응형' },
              { id: 'p2-2', title: '프로 스튜디오', description: '비즈니스·브랜드 추천', tag: '인기 추천', metric: '79000', features: 'AI 이미지·3D 생성,Blender GLB 연동,React 전체 소스 ZIP' },
              { id: 'p2-3', title: '엔터프라이즈', description: '팀 협업 및 전담 지원', tag: '기업용', metric: '199000', features: 'Supabase 클라우드 동기화,맞춤 배포 아키텍처,전담 기술 지원' },
            ],
            motion: {
              entrance: 'staggered-scroll',
              interaction: 'tilt-3d',
              backgroundEffect: 'morphing-shapes',
              duration: 0.75,
              delay: 0.08,
              intensity: intensityMultiplier,
              customProps: { maxTilt: 10, glare: true },
            },
            paddingY: 'spacious',
          },
        ],
      },
      {
        id: 'page-contact',
        name: '문의 · 예약',
        slug: '/contact',
        sections: [
          {
            id: 'sec-p3-contact',
            type: 'contact',
            name: '상담 예약 페이지',
            visible: true,
            layout: 'centered',
            eyebrow: 'CONTACT US',
            headline: '프로젝트 상담 및 데모 예약',
            subheadline: '원하시는 일정과 내용을 남겨주시면 24시간 내로 안내해 드립니다.',
            ctaLabel: '예약 요청 보내기',
            items: [],
            motion: {
              entrance: 'text-mask-reveal',
              interaction: 'confetti',
              backgroundEffect: 'liquid-background',
              duration: 0.8,
              delay: 0.08,
              intensity: intensityMultiplier,
              customProps: {},
            },
            paddingY: 'spacious',
          },
        ],
      },
    ],
    globalMotion: {
      smoothScroll: true,
      cursorContext: true,
      intensity: concept.motionIntensity,
    },
    responsive: {
      mobileStack: true,
      reduceParallaxOnMobile: true,
      hideCustomCursorOnTouch: true,
    },
  };

  return validateDesignJSON(rawDesign).compiledDesign;
}
