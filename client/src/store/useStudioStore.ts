import { create } from 'zustand';
import type {
  DesignJSON,
  DesignPage,
  DesignSection,
  DesignTheme,
  Scene3DConfig,
  SectionType,
} from '../types/designSchema';
import type {
  ApiStatusInfo,
  AssetRole,
  ConceptBrief,
  ProjectAsset,
  ProjectRecord,
  StudioView,
  ViewportMode,
} from '../types/project';
import type { ImplementedMotionId, SectionMotionConfig } from '../types/motion';
import { projectRepository } from '../data/projectRepository';
import {
  loadSupabaseConfig,
  saveSupabaseConfig,
  type SupabaseConfig,
} from '../data/supabaseRepository';
import {
  deleteAssetData,
  loadAssetsMap,
  readFileAsDataUrl,
  saveAssetData,
} from '../data/assetStorage';
import { STUDIO_TEMPLATES, type StudioTemplate } from '../data/templates';
import {
  applyAutoChoreography,
  applyVibePackToDesign,
  CHOREOGRAPHY_PRESETS,
  VIBE_PACKS,
  type ChoreographyId,
} from '../data/autoDirector';
import { validateDesignJSON } from '../compiler/designValidator';
import {
  checkBackendHealth,
  generateWebsiteDesign,
  reviseWebsiteWithAi,
} from '../services/apiClient';

export interface ToastItem {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

const MAX_HISTORY = 35;

interface StudioState {
  initialized: boolean;
  view: StudioView;
  projects: ProjectRecord[];
  activeProjectId: string | null;
  activePageId: string | null;
  selectedSectionId: string | null;
  assetDataMap: Record<string, string>;
  viewport: ViewportMode;
  interactiveMode: boolean;
  reducedMotionOverride: boolean;
  replayKey: number;
  lastSavedAt: string | null;
  isGenerating: boolean;
  isRevising: boolean;
  apiStatus: ApiStatusInfo;
  supabaseConfig: SupabaseConfig;
  undoStack: DesignJSON[];
  redoStack: DesignJSON[];
  toasts: ToastItem[];

  // Lifecycle & navigation
  bootstrap: () => Promise<void>;
  refreshApiStatus: () => Promise<void>;
  setView: (view: StudioView) => void;
  pushToast: (tone: ToastItem['tone'], message: string) => void;
  dismissToast: (id: string) => void;

  // Storage (Local / Supabase)
  updateSupabaseConfig: (cfg: SupabaseConfig) => Promise<void>;
  syncProjectsToSupabase: () => Promise<void>;

  // Project CRUD
  createProjectFromConcept: (
    name: string,
    concept: ConceptBrief,
    draftAssets: { asset: ProjectAsset; dataUrl: string }[]
  ) => Promise<ProjectRecord>;
  createProjectFromTemplate: (template: StudioTemplate) => Promise<ProjectRecord>;
  openProject: (id: string) => Promise<void>;
  duplicateProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  renameActiveProject: (name: string) => Promise<void>;
  saveActiveProjectNow: () => Promise<void>;

  // Undo / Redo & AI Auto-Director
  undo: () => Promise<void>;
  redo: () => Promise<void>;
  applyVibePack: (packId: string) => Promise<void>;
  applyChoreography: (presetId: ChoreographyId) => Promise<void>;
  reviseActiveDesignWithAi: (instruction: string, sectionId?: string) => Promise<void>;

  // Editor state & mutations
  setViewport: (vp: ViewportMode) => void;
  setInteractiveMode: (interactive: boolean) => void;
  toggleReducedMotionOverride: () => void;
  triggerReplay: () => void;
  selectPage: (pageId: string) => void;
  selectSection: (sectionId: string | null) => void;
  addPage: (name: string) => Promise<void>;
  addSection: (type: SectionType) => Promise<void>;
  updateSection: (sectionId: string, updater: (sec: DesignSection) => DesignSection) => Promise<void>;
  updateSectionMotion: (
    sectionId: string,
    patch: Partial<SectionMotionConfig>
  ) => Promise<void>;
  moveSection: (sectionId: string, direction: 'up' | 'down') => Promise<void>;
  reorderSection: (fromId: string, toId: string) => Promise<void>;
  deleteSection: (sectionId: string) => Promise<void>;
  updateTheme: (patch: Partial<DesignTheme>) => Promise<void>;
  toggleGlobalCursor: () => Promise<void>;
  applyCompiledDesign: (rawJson: string | DesignJSON) => Promise<{ ok: boolean; message: string }>;
  applyMotionEffectToActive: (effectId: ImplementedMotionId) => Promise<void>;

  // Media assets & 3D Studio
  uploadAssetToActiveProject: (file: File, role?: AssetRole) => Promise<ProjectAsset | null>;
  addGeneratedImageToActiveProject: (
    name: string,
    dataUrl: string,
    bindToHero?: boolean
  ) => Promise<ProjectAsset | null>;
  addModel3DAssetToActiveProject: (name: string, dataUrl: string) => Promise<ProjectAsset | null>;
  attach3DSceneToActiveProject: (
    scene3d: Scene3DConfig,
    blenderScript?: string
  ) => Promise<void>;
  removeAssetFromActiveProject: (assetId: string) => Promise<void>;
  assignAssetToSection: (sectionId: string, assetId: string | undefined) => Promise<void>;
}

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function cloneDesign(design: DesignJSON): DesignJSON {
  return JSON.parse(JSON.stringify(design)) as DesignJSON;
}

function createDefaultSection(type: SectionType, order: number): DesignSection {
  const baseId = uid(`sec-${type}`);
  const presets: Record<SectionType, Partial<DesignSection>> = {
    hero: {
      name: '히어로 섹션',
      layout: 'centered',
      eyebrow: 'NEW HERO',
      headline: '차세대 인터랙티브 브랜드 경험',
      subheadline: '실시간 3D 리퀴드 셰이더와 모션 타이포그래피로 시선을 사로잡습니다.',
      ctaLabel: '지금 시작하기',
      motion: {
        entrance: 'text-mask-reveal',
        interaction: 'magnetic-button',
        backgroundEffect: 'liquid-background',
        duration: 0.9,
        delay: 0.05,
        intensity: 0.9,
        customProps: { speed: 1.0, distortion: 0.55 },
      },
      paddingY: 'spacious',
    },
    features: {
      name: '3D 기능 카드 그리드',
      layout: 'bento-grid',
      eyebrow: '핵심 기능',
      headline: '크리에이티브 속도를 높이는 설계',
      subheadline: '3D 틸트 카드와 순차 등장 스크롤로 핵심 가치를 명확하게 전달합니다.',
      items: [
        { id: uid('it'), title: '실시간 프리뷰', description: '편집 즉시 중앙 캔버스에 반영됩니다.', tag: '실시간' },
        { id: uid('it'), title: '22종 모션 레지스트리', description: '검증된 인터랙션을 코드 없이 조합합니다.', tag: '모션' },
        { id: uid('it'), title: '완벽한 반응형', description: '모바일과 데스크톱 화면을 동시에 지원합니다.', tag: '반응형' },
      ],
      motion: {
        entrance: 'staggered-scroll',
        interaction: 'tilt-3d',
        backgroundEffect: 'none',
        duration: 0.75,
        delay: 0.15,
        intensity: 0.85,
        customProps: { maxTilt: 14, glare: true },
      },
      paddingY: 'normal',
    },
    showcase: {
      name: '패럴랙스 쇼케이스',
      layout: 'split-right',
      eyebrow: '비주얼 쇼케이스',
      headline: '입체적인 미디어 스포트라이트',
      subheadline: '업로드한 이미지나 영상을 연결해 패럴랙스와 탄성 드래그 인터랙션을 체험하세요.',
      ctaLabel: '자세히 보기',
      items: [],
      motion: {
        entrance: 'controlled-parallax',
        interaction: 'rubber-band',
        backgroundEffect: 'none',
        duration: 0.8,
        delay: 0.2,
        intensity: 0.85,
        customProps: { depth: 36 },
      },
      paddingY: 'normal',
    },
    marquee: {
      name: '무한 흐름 키워드 배너',
      layout: 'centered',
      eyebrow: '브랜드 키워드',
      headline: '무한 스트림',
      subheadline: '',
      items: [
        { id: uid('mq'), title: '모션 AI 스튜디오', description: '' },
        { id: uid('mq'), title: '3D 리퀴드 셰이더', description: '' },
        { id: uid('mq'), title: 'GSAP 타임라인', description: '' },
        { id: uid('mq'), title: '인터랙티브 디자인', description: '' },
      ],
      motion: {
        entrance: 'infinite-marquee',
        interaction: 'none',
        backgroundEffect: 'none',
        duration: 0.6,
        delay: 0.1,
        intensity: 0.8,
        customProps: { speed: 20, pauseOnHover: true },
      },
      paddingY: 'compact',
    },
    stats: {
      name: '핵심 성과 지표',
      layout: 'bento-grid',
      eyebrow: '성능 벤치마크',
      headline: '수치로 증명하는 인터랙션 품질',
      subheadline: '핵심 KPI와 기술 지표를 세련된 글래스 카드로 시각화합니다.',
      items: [
        { id: uid('st'), title: '렌더링 프레임', description: 'GPU 가속 애니메이션', metric: '60 FPS', tag: '속도' },
        { id: uid('st'), title: '모션 컴포넌트', description: '재사용 가능한 라이브러리', metric: '22종', tag: '모션' },
        { id: uid('st'), title: '스키마 안전성', description: '컴파일러 자동 검증', metric: '100%', tag: '검증' },
      ],
      motion: {
        entrance: 'staggered-scroll',
        interaction: 'tilt-3d',
        backgroundEffect: 'none',
        duration: 0.7,
        delay: 0.2,
        intensity: 0.8,
        customProps: { maxTilt: 12, glare: true },
      },
      paddingY: 'normal',
    },
    gallery: {
      name: '비주얼 갤러리',
      layout: 'bento-grid',
      eyebrow: '포트폴리오',
      headline: '엄선된 비주얼 아카이브',
      subheadline: '가로 스크롤이나 3D 틸트 카드로 작품을 돋보이게 전시합니다.',
      items: [
        { id: uid('gl'), title: '아트워크 01', description: '인터랙티브 공간 디자인', tag: '01' },
        { id: uid('gl'), title: '아트워크 02', description: '키네틱 브랜드 시스템', tag: '02' },
        { id: uid('gl'), title: '아트워크 03', description: 'WebGL 셰이더 비주얼', tag: '03' },
      ],
      motion: {
        entrance: 'horizontal-scroll',
        interaction: 'tilt-3d',
        backgroundEffect: 'morphing-shapes',
        duration: 0.75,
        delay: 0.2,
        intensity: 0.9,
        customProps: { speed: 1.2 },
      },
      paddingY: 'normal',
    },
    cta: {
      name: '축하 컨페티 CTA',
      layout: 'centered',
      eyebrow: '지금 시작하기',
      headline: '잊을 수 없는 웹사이트를 지금 런칭하세요',
      subheadline: '버튼을 클릭하면 네온 컨페티 폭죽 인터랙션이 즉시 실행됩니다.',
      ctaLabel: '축하 폭죽 터뜨리기',
      items: [],
      motion: {
        entrance: 'split-text',
        interaction: 'confetti',
        backgroundEffect: 'morphing-shapes',
        duration: 0.8,
        delay: 0.25,
        intensity: 1.0,
        customProps: { particleCount: 65 },
      },
      paddingY: 'normal',
    },
    pricing: {
      name: '요금제 플랜 (월/연 토글)',
      layout: 'bento-grid',
      eyebrow: '투명한 요금제',
      headline: '비즈니스 규모에 맞는 플랜',
      subheadline: '월간/연간 결제 토글을 눌러 20% 할인 혜택을 확인하세요.',
      items: [
        { id: uid('pr'), title: '스타터', description: '개인·초기 프로젝트용', tag: '기본', metric: '29000', features: '22종 모션 효과,HTML 내보내기,모바일 반응형' },
        { id: uid('pr'), title: '프로 스튜디오', description: '브랜드·팀 추천 플랜', tag: '인기 추천', metric: '79000', features: 'AI 이미지·3D 생성,Blender GLB 연동,React 전체 소스 ZIP' },
        { id: uid('pr'), title: '엔터프라이즈', description: '기업 전담 구축', tag: '기업용', metric: '199000', features: 'Supabase 클라우드 동기화,맞춤 배포 아키텍처,전담 지원' },
      ],
      motion: {
        entrance: 'staggered-scroll',
        interaction: 'tilt-3d',
        backgroundEffect: 'none',
        duration: 0.75,
        delay: 0.15,
        intensity: 0.85,
        customProps: { maxTilt: 10, glare: true },
      },
      paddingY: 'normal',
    },
    faq: {
      name: '자주 묻는 질문 (FAQ)',
      layout: 'centered',
      eyebrow: 'FAQ',
      headline: '자주 묻는 질문',
      subheadline: '질문을 클릭하면 답변이 부드럽게 열립니다.',
      items: [
        { id: uid('fq'), title: '초보자도 직접 수정할 수 있나요?', description: '네! AI 자동 수정 바에 말로 입력하거나 화면 글자를 직접 클릭해 고칠 수 있습니다.' },
        { id: uid('fq'), title: 'Blender 3D 모델을 넣을 수 있나요?', description: '3D · Codex 허브에서 .glb 파일을 올리거나 bpy 스크립트를 자동 생성해 바로 삽입할 수 있습니다.' },
      ],
      motion: {
        entrance: 'staggered-scroll',
        interaction: 'none',
        backgroundEffect: 'none',
        duration: 0.7,
        delay: 0.15,
        intensity: 0.8,
        customProps: {},
      },
      paddingY: 'normal',
    },
    contact: {
      name: '실시간 문의 · 예약 폼',
      layout: 'centered',
      eyebrow: '문의 · 예약',
      headline: '프로젝트 상담을 신청해 보세요',
      subheadline: '양식을 제출하면 실시간 확인 인터랙션이 작동합니다.',
      ctaLabel: '상담 · 예약 신청하기',
      items: [],
      motion: {
        entrance: 'split-text',
        interaction: 'confetti',
        backgroundEffect: 'morphing-shapes',
        duration: 0.75,
        delay: 0.15,
        intensity: 0.9,
        customProps: {},
      },
      paddingY: 'normal',
    },
    scene3d: {
      name: '실시간 3D 모델 뷰어',
      layout: 'split-right',
      eyebrow: 'BLENDER · THREE.JS 3D',
      headline: '직접 돌려보는 실시간 3D 오브제',
      subheadline: '마우스로 드래그해 360도 회전하고 확대해 보세요.',
      ctaLabel: '3D 자세히 보기',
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
        delay: 0.15,
        intensity: 0.9,
        customProps: {},
      },
      paddingY: 'normal',
    },
  };

      const chosen = presets[type];
  return {
    id: baseId,
    type,
    name: `${chosen.name ?? type} #${order}`,
    visible: true,
    layout: chosen.layout ?? 'centered',
    eyebrow: chosen.eyebrow ?? type.toUpperCase(),
    headline: chosen.headline ?? '새 섹션',
    subheadline: chosen.subheadline ?? '',
    ctaLabel: chosen.ctaLabel,
    scene3d: chosen.scene3d,
    items: chosen.items ?? [],
    motion: chosen.motion ?? {
      entrance: 'staggered-scroll',
      interaction: 'tilt-3d',
      backgroundEffect: 'none',
      duration: 0.75,
      delay: 0.1,
      intensity: 0.8,
      customProps: {},
    },
    paddingY: chosen.paddingY ?? 'normal',
  };
}

function getActiveProjectFromState(state: StudioState): ProjectRecord | null {
  if (!state.activeProjectId) return null;
  return state.projects.find((p) => p.id === state.activeProjectId) ?? null;
}

export const useStudioStore = create<StudioState>((set, get) => {
  /** Helper to commit a design mutation while recording an Undo snapshot */
  const commitDesignMutation = async (
    nextDesign: DesignJSON,
    extraState: Partial<StudioState> = {}
  ) => {
    const active = getActiveProjectFromState(get());
    if (!active) return null;

    const snapshot = cloneDesign(active.design);
    const saved = await projectRepository.save({
      ...active,
      design: nextDesign,
    });
    const projects = await projectRepository.list();
    set((s) => ({
      projects,
      lastSavedAt: saved.updatedAt,
      undoStack: [...s.undoStack.slice(-(MAX_HISTORY - 1)), snapshot],
      redoStack: [],
      ...extraState,
    }));
    return saved;
  };

  return {
    initialized: false,
    view: 'dashboard',
    projects: [],
    activeProjectId: null,
    activePageId: null,
    selectedSectionId: null,
    assetDataMap: {},
    viewport: 'desktop',
    interactiveMode: true,
    reducedMotionOverride: false,
    replayKey: 1,
    lastSavedAt: null,
    isGenerating: false,
    isRevising: false,
    apiStatus: {
      checked: false,
      online: false,
      geminiConfigured: false,
      mode: 'demo',
      model: 'demo-compiler-v1',
      message: 'API 연결 상태를 확인하고 있습니다...',
    },
    supabaseConfig: loadSupabaseConfig(),
    undoStack: [],
    redoStack: [],
    toasts: [],

    pushToast: (tone, message) => {
      const id = uid('toast');
      set((s) => ({ toasts: [...s.toasts.slice(-3), { id, tone, message }] }));
      window.setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, 3600);
    },

    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

    refreshApiStatus: async () => {
      const status = await checkBackendHealth();
      set({ apiStatus: status });
    },

    updateSupabaseConfig: async (cfg) => {
      saveSupabaseConfig(cfg);
      set({ supabaseConfig: cfg });
      const projects = await projectRepository.list();
      set({ projects });
      get().pushToast(
        'success',
        cfg.enabled
          ? 'Supabase 클라우드 저장소 연동이 활성화되었습니다.'
          : '로컬 저장소 모드로 전환되었습니다.'
      );
    },

    syncProjectsToSupabase: async () => {
      const res = await projectRepository.syncAllToSupabase();
      if (res.error) {
        get().pushToast('error', `동기화 실패: ${res.error}`);
      } else {
        get().pushToast('success', `총 ${res.synced}개의 프로젝트를 Supabase 클라우드에 동기화했습니다.`);
      }
    },

    bootstrap: async () => {
      const projects = await projectRepository.list();
      let seededProjects = projects;

      if (seededProjects.length === 0) {
        const starterTpl = STUDIO_TEMPLATES[0];
        const now = new Date().toISOString();
        const starter: ProjectRecord = {
          id: 'proj-starter-aether',
          name: '에테르 공간 AI 스튜디오 (샘플)',
          description: starterTpl.description,
          concept: {
            prompt:
              '미래지향적 3D WebGL 셰이더와 마그네틱 인터랙션을 갖춘 크리에이티브 AI 스튜디오 웹사이트',
            stylePreset: starterTpl.stylePreset,
            targetAudience: '크리에이티브 디렉터 및 AI 스타트업',
            referenceUrl: '',
            headlineIdea: '실시간으로 살아 숨 쉬는 디지털 월드를 조각합니다',
            primaryColor: starterTpl.design.theme.primaryAccent,
            secondaryColor: starterTpl.design.theme.secondaryAccent,
            motionIntensity: 'cinematic',
          },
          design: starterTpl.design,
          assets: [],
          motionSettings: {
            reducedMotionOverride: false,
            cursorContextEnabled: true,
            intensity: 'cinematic',
          },
          createdAt: now,
          updatedAt: now,
        };
        await projectRepository.save(starter);
        seededProjects = [starter];
      }

      const savedActiveId = projectRepository.getActiveProjectId();
      const matched =
        (savedActiveId ? seededProjects.find((p) => p.id === savedActiveId) : null) ??
        seededProjects[0] ??
        null;

      const hashView = window.location.hash.replace('#', '') as StudioView;
      const validHashView: StudioView =
        hashView === 'editor' && matched
          ? 'editor'
          : hashView === 'new-project' ||
              hashView === 'motion-library' ||
              hashView === 'studio-3d'
            ? hashView
            : 'dashboard';

      let assetDataMap: Record<string, string> = {};
      if (matched && matched.assets.length > 0) {
        assetDataMap = await loadAssetsMap(matched.assets.map((a) => a.id));
      }

      const firstPage = matched?.design.pages[0] ?? null;
      set({
        initialized: true,
        projects: seededProjects,
        activeProjectId: matched?.id ?? seededProjects[0]?.id ?? null,
        activePageId: firstPage?.id ?? null,
        selectedSectionId: firstPage?.sections[0]?.id ?? null,
        assetDataMap,
        view: validHashView,
        lastSavedAt: matched?.updatedAt ?? null,
        supabaseConfig: loadSupabaseConfig(),
      });

      void get().refreshApiStatus();
    },

    setView: (view) => {
      window.location.hash = view;
      set({ view });
    },

    createProjectFromConcept: async (name, concept, draftAssets) => {
      set({ isGenerating: true });
      try {
        const assets: ProjectAsset[] = draftAssets.map((d) => d.asset);
        const newAssetMap: Record<string, string> = {};
        const imageDataUrls: string[] = [];

        for (const item of draftAssets) {
          await saveAssetData(item.asset.id, item.dataUrl);
          newAssetMap[item.asset.id] = item.dataUrl;
          if (item.asset.kind === 'image' && imageDataUrls.length < 2) {
            imageDataUrls.push(item.dataUrl);
          }
        }

        const { apiStatus } = get();
        const result = await generateWebsiteDesign(
          name.trim() || '새 모션 웹사이트',
          concept,
          assets,
          apiStatus.online && apiStatus.geminiConfigured,
          imageDataUrls
        );

        const now = new Date().toISOString();
        const project: ProjectRecord = {
          id: uid('proj'),
          name: name.trim() || '새 모션 웹사이트',
          description: concept.prompt.slice(0, 140) || result.design.meta.tagline,
          concept,
          design: result.design,
          assets,
          motionSettings: {
            reducedMotionOverride: false,
            cursorContextEnabled: true,
            intensity: concept.motionIntensity,
          },
          createdAt: now,
          updatedAt: now,
        };

        const saved = await projectRepository.save(project);
        projectRepository.setActiveProjectId(saved.id);
        const projects = await projectRepository.list();
        const firstPage = saved.design.pages[0];

        window.location.hash = 'editor';
        set({
          projects,
          activeProjectId: saved.id,
          activePageId: firstPage?.id ?? null,
          selectedSectionId: firstPage?.sections[0]?.id ?? null,
          assetDataMap: { ...get().assetDataMap, ...newAssetMap },
          view: 'editor',
          interactiveMode: true,
          lastSavedAt: saved.updatedAt,
          replayKey: get().replayKey + 1,
          undoStack: [],
          redoStack: [],
          isGenerating: false,
        });

        get().pushToast('success', result.note);
        return saved;
      } catch (err) {
        set({ isGenerating: false });
        get().pushToast('error', `프로젝트 생성 오류: ${(err as Error).message}`);
        throw err;
      }
    },

    createProjectFromTemplate: async (template) => {
      const now = new Date().toISOString();
      const clonedDesign: DesignJSON = cloneDesign(template.design);
      const project: ProjectRecord = {
        id: uid('proj'),
        name: `${template.name} 프로젝트`,
        description: template.description,
        concept: {
          prompt: template.description,
          stylePreset: template.stylePreset,
          targetAudience: template.category,
          referenceUrl: '',
          headlineIdea: clonedDesign.pages[0]?.sections[0]?.headline ?? '',
          primaryColor: clonedDesign.theme.primaryAccent,
          secondaryColor: clonedDesign.theme.secondaryAccent,
          motionIntensity: clonedDesign.globalMotion.intensity,
        },
        design: clonedDesign,
        assets: [],
        motionSettings: {
          reducedMotionOverride: false,
          cursorContextEnabled: true,
          intensity: clonedDesign.globalMotion.intensity,
        },
        createdAt: now,
        updatedAt: now,
      };

      const saved = await projectRepository.save(project);
      projectRepository.setActiveProjectId(saved.id);
      const projects = await projectRepository.list();
      const firstPage = saved.design.pages[0];

      window.location.hash = 'editor';
      set({
        projects,
        activeProjectId: saved.id,
        activePageId: firstPage?.id ?? null,
        selectedSectionId: firstPage?.sections[0]?.id ?? null,
        view: 'editor',
        lastSavedAt: saved.updatedAt,
        replayKey: get().replayKey + 1,
        undoStack: [],
        redoStack: [],
      });
      get().pushToast('success', `"${template.name}" 템플릿으로 새 프로젝트를 만들었습니다.`);
      return saved;
    },

    openProject: async (id) => {
      const project =
        get().projects.find((p) => p.id === id) ?? (await projectRepository.getById(id));
      if (!project) return;
      projectRepository.setActiveProjectId(project.id);
      const loadedMap =
        project.assets.length > 0
          ? await loadAssetsMap(project.assets.map((a) => a.id))
          : {};
      const firstPage = project.design.pages[0];
      window.location.hash = 'editor';
      set({
        activeProjectId: project.id,
        activePageId: firstPage?.id ?? null,
        selectedSectionId: firstPage?.sections[0]?.id ?? null,
        assetDataMap: { ...get().assetDataMap, ...loadedMap },
        view: 'editor',
        lastSavedAt: project.updatedAt,
        replayKey: get().replayKey + 1,
        undoStack: [],
        redoStack: [],
      });
    },

    duplicateProject: async (id) => {
      const source = get().projects.find((p) => p.id === id);
      if (!source) return;
      const now = new Date().toISOString();
      const clonedAssets: ProjectAsset[] = [];
      const loadedMap = await loadAssetsMap(source.assets.map((a) => a.id));
      const newMap: Record<string, string> = {};
      const idRemap = new Map<string, string>();

      for (const a of source.assets) {
        const nextId = uid('asset');
        idRemap.set(a.id, nextId);
        clonedAssets.push({ ...a, id: nextId, createdAt: now });
        if (loadedMap[a.id]) {
          await saveAssetData(nextId, loadedMap[a.id]);
          newMap[nextId] = loadedMap[a.id];
        }
      }

      const clonedDesign = cloneDesign(source.design);
      for (const page of clonedDesign.pages) {
        for (const sec of page.sections) {
          if (sec.assetId && idRemap.has(sec.assetId)) {
            sec.assetId = idRemap.get(sec.assetId);
          }
        }
      }

      const copy: ProjectRecord = {
        ...JSON.parse(JSON.stringify(source)),
        id: uid('proj'),
        name: `${source.name} (복사본)`,
        design: clonedDesign,
        assets: clonedAssets,
        createdAt: now,
        updatedAt: now,
      };

      await projectRepository.save(copy);
      const projects = await projectRepository.list();
      set((s) => ({
        projects,
        assetDataMap: { ...s.assetDataMap, ...newMap },
      }));
      get().pushToast('info', `"${source.name}" 프로젝트를 복제했습니다.`);
    },

    deleteProject: async (id) => {
      await projectRepository.delete(id);
      const projects = await projectRepository.list();
      const activeDeleted = get().activeProjectId === id;
      set({
        projects,
        activeProjectId: activeDeleted ? projects[0]?.id ?? null : get().activeProjectId,
        view: activeDeleted && get().view === 'editor' ? 'dashboard' : get().view,
      });
      get().pushToast('info', '프로젝트를 삭제했습니다.');
    },

    renameActiveProject: async (name) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const next: ProjectRecord = {
        ...active,
        name,
        design: {
          ...active.design,
          meta: { ...active.design.meta, title: name },
        },
      };
      const saved = await projectRepository.save(next);
      const projects = await projectRepository.list();
      set({ projects, lastSavedAt: saved.updatedAt });
    },

    saveActiveProjectNow: async () => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const saved = await projectRepository.save(active);
      const projects = await projectRepository.list();
      set({ projects, lastSavedAt: saved.updatedAt });
      get().pushToast(
        'success',
        get().supabaseConfig.enabled
          ? '로컬 및 Supabase 클라우드에 저장되었습니다.'
          : '프로젝트가 로컬 저장소에 안전하게 저장되었습니다.'
      );
    },

    undo: async () => {
      const { undoStack } = get();
      const active = getActiveProjectFromState(get());
      if (!active || undoStack.length === 0) return;

      const previousDesign = undoStack[undoStack.length - 1];
      const currentSnapshot = cloneDesign(active.design);
      const saved = await projectRepository.save({ ...active, design: previousDesign });
      const projects = await projectRepository.list();

      set((s) => ({
        projects,
        lastSavedAt: saved.updatedAt,
        undoStack: s.undoStack.slice(0, -1),
        redoStack: [...s.redoStack.slice(-(MAX_HISTORY - 1)), currentSnapshot],
      }));
      get().pushToast('info', '이전 상태로 되돌렸습니다. (실행 취소)');
    },

    redo: async () => {
      const { redoStack } = get();
      const active = getActiveProjectFromState(get());
      if (!active || redoStack.length === 0) return;

      const nextDesign = redoStack[redoStack.length - 1];
      const currentSnapshot = cloneDesign(active.design);
      const saved = await projectRepository.save({ ...active, design: nextDesign });
      const projects = await projectRepository.list();

      set((s) => ({
        projects,
        lastSavedAt: saved.updatedAt,
        undoStack: [...s.undoStack.slice(-(MAX_HISTORY - 1)), currentSnapshot],
        redoStack: s.redoStack.slice(0, -1),
      }));
      get().pushToast('info', '변경 사항을 다시 적용했습니다. (다시 실행)');
    },

    applyVibePack: async (packId) => {
      const active = getActiveProjectFromState(get());
      const pack = VIBE_PACKS.find((p) => p.id === packId);
      if (!active || !pack) return;
      const nextDesign = applyVibePackToDesign(active.design, pack);
      await commitDesignMutation(nextDesign, { replayKey: get().replayKey + 1 });
      get().pushToast('success', `"${pack.name}" 분위기 팩(색상·폰트·모션)을 전체 적용했습니다!`);
    },

    applyChoreography: async (presetId) => {
      const active = getActiveProjectFromState(get());
      const preset = CHOREOGRAPHY_PRESETS.find((p) => p.id === presetId);
      if (!active || !preset) return;
      const nextDesign = applyAutoChoreography(active.design, presetId);
      await commitDesignMutation(nextDesign, { replayKey: get().replayKey + 1 });
      get().pushToast('success', `"${preset.name}" 모션 자동 안무를 전 섹션에 적용했습니다!`);
    },

    reviseActiveDesignWithAi: async (instruction, sectionId) => {
      const active = getActiveProjectFromState(get());
      if (!active || !instruction.trim()) return;
      set({ isRevising: true });
      try {
        const { apiStatus } = get();
        const res = await reviseWebsiteWithAi(
          active.design,
          instruction.trim(),
          apiStatus.online && apiStatus.geminiConfigured,
          sectionId
        );
        const firstPage = res.design.pages[0];
        await commitDesignMutation(res.design, {
          activePageId:
            res.design.pages.find((p) => p.id === get().activePageId)?.id ?? firstPage?.id ?? null,
          selectedSectionId: sectionId ?? firstPage?.sections[0]?.id ?? null,
          replayKey: get().replayKey + 1,
          isRevising: false,
        });
        get().pushToast('success', res.summary);
      } catch (err) {
        set({ isRevising: false });
        get().pushToast('error', `AI 자동 수정 오류: ${(err as Error).message}`);
      }
    },

    setViewport: (viewport) => set({ viewport }),
    setInteractiveMode: (interactiveMode) => set({ interactiveMode }),
    toggleReducedMotionOverride: () =>
      set((s) => ({ reducedMotionOverride: !s.reducedMotionOverride })),
    triggerReplay: () => set((s) => ({ replayKey: s.replayKey + 1 })),

    selectPage: (pageId) => {
      const active = getActiveProjectFromState(get());
      const page = active?.design.pages.find((p) => p.id === pageId);
      set({
        activePageId: pageId,
        selectedSectionId: page?.sections[0]?.id ?? null,
      });
    },

    selectSection: (sectionId) => set({ selectedSectionId: sectionId }),

    addPage: async (name) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const slug = `/${name.toLowerCase().replace(/[^a-z0-9가-힣]+/g, '-') || 'page'}`;
      const newPage: DesignPage = {
        id: uid('page'),
        name: name.trim() || `페이지 ${active.design.pages.length + 1}`,
        slug,
        sections: [createDefaultSection('hero', 1)],
      };
      await commitDesignMutation(
        {
          ...active.design,
          pages: [...active.design.pages, newPage],
        },
        {
          activePageId: newPage.id,
          selectedSectionId: newPage.sections[0].id,
        }
      );
      get().pushToast('success', `"${newPage.name}" 페이지가 추가되었습니다.`);
    },

    addSection: async (type) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const pageId = get().activePageId ?? active.design.pages[0]?.id;
      const newSec = createDefaultSection(
        type,
        (active.design.pages.find((p) => p.id === pageId)?.sections.length ?? 0) + 1
      );
      const nextPages = active.design.pages.map((page) =>
        page.id === pageId ? { ...page, sections: [...page.sections, newSec] } : page
      );
      await commitDesignMutation(
        { ...active.design, pages: nextPages },
        { selectedSectionId: newSec.id, replayKey: get().replayKey + 1 }
      );
      get().pushToast('success', `"${newSec.name}" 섹션이 추가되었습니다.`);
    },

    updateSection: async (sectionId, updater) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const nextPages = active.design.pages.map((page) => ({
        ...page,
        sections: page.sections.map((sec) => (sec.id === sectionId ? updater(sec) : sec)),
      }));
      await commitDesignMutation({ ...active.design, pages: nextPages });
    },

    updateSectionMotion: async (sectionId, patch) => {
      await get().updateSection(sectionId, (sec) => ({
        ...sec,
        motion: {
          ...sec.motion,
          ...patch,
          customProps: patch.customProps
            ? { ...sec.motion.customProps, ...patch.customProps }
            : sec.motion.customProps,
        },
      }));
    },

    moveSection: async (sectionId, direction) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const pageId = get().activePageId ?? active.design.pages[0]?.id;
      const nextPages = active.design.pages.map((page) => {
        if (page.id !== pageId) return page;
        const idx = page.sections.findIndex((s) => s.id === sectionId);
        if (idx < 0) return page;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= page.sections.length) return page;
        const arr = [...page.sections];
        const [removed] = arr.splice(idx, 1);
        arr.splice(target, 0, removed);
        return { ...page, sections: arr };
      });
      await commitDesignMutation({ ...active.design, pages: nextPages });
    },

    reorderSection: async (fromId, toId) => {
      if (fromId === toId) return;
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const pageId = get().activePageId ?? active.design.pages[0]?.id;
      const nextPages = active.design.pages.map((page) => {
        if (page.id !== pageId) return page;
        const fromIdx = page.sections.findIndex((s) => s.id === fromId);
        const toIdx = page.sections.findIndex((s) => s.id === toId);
        if (fromIdx < 0 || toIdx < 0) return page;
        const arr = [...page.sections];
        const [moved] = arr.splice(fromIdx, 1);
        arr.splice(toIdx, 0, moved);
        return { ...page, sections: arr };
      });
      await commitDesignMutation({ ...active.design, pages: nextPages });
      get().pushToast('info', '섹션 순서를 변경했습니다.');
    },

    deleteSection: async (sectionId) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const pageId = get().activePageId ?? active.design.pages[0]?.id;
      const page = active.design.pages.find((p) => p.id === pageId);
      if (!page || page.sections.length <= 1) {
        get().pushToast('warning', '최소 1개의 섹션은 유지되어야 합니다.');
        return;
      }
      const nextPages = active.design.pages.map((p) =>
        p.id === pageId
          ? { ...p, sections: p.sections.filter((s) => s.id !== sectionId) }
          : p
      );
      const updatedPage = nextPages.find((p) => p.id === pageId);
      await commitDesignMutation(
        { ...active.design, pages: nextPages },
        { selectedSectionId: updatedPage?.sections[0]?.id ?? null }
      );
      get().pushToast('info', '섹션을 삭제했습니다.');
    },

    updateTheme: async (patch) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      await commitDesignMutation({
        ...active.design,
        theme: { ...active.design.theme, ...patch },
      });
    },

    toggleGlobalCursor: async () => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      const nextEnabled = !active.design.globalMotion.cursorContext;
      await commitDesignMutation({
        ...active.design,
        globalMotion: {
          ...active.design.globalMotion,
          cursorContext: nextEnabled,
        },
      });
    },

    applyCompiledDesign: async (rawJson) => {
      const active = getActiveProjectFromState(get());
      if (!active) return { ok: false, message: '열려 있는 프로젝트가 없습니다.' };

      const result = validateDesignJSON(rawJson);
      const firstPage = result.compiledDesign.pages[0];
      await commitDesignMutation(result.compiledDesign, {
        activePageId: firstPage?.id ?? null,
        selectedSectionId: firstPage?.sections[0]?.id ?? null,
        replayKey: get().replayKey + 1,
      });

      const msg = result.valid
        ? '디자인 JSON 검증 통과 및 실시간 반영 완료'
        : `오류 ${result.errors.length}건 차단/복구 후 안전하게 반영되었습니다.`;
      get().pushToast(result.valid ? 'success' : 'warning', msg);
      return { ok: result.valid, message: msg };
    },

    applyMotionEffectToActive: async (effectId) => {
      let active = getActiveProjectFromState(get());
      if (!active) {
        active = await get().createProjectFromTemplate(STUDIO_TEMPLATES[0]);
      }
      const pageId = get().activePageId ?? active.design.pages[0]?.id;
      const page = active.design.pages.find((p) => p.id === pageId) ?? active.design.pages[0];
      const targetSecId = get().selectedSectionId ?? page?.sections[0]?.id;
      if (!targetSecId) return;

      if (effectId === 'cursor-context') {
        await get().toggleGlobalCursor();
      } else if (effectId === 'page-transition' || effectId === 'sticky-header') {
        get().pushToast(
          'success',
          effectId === 'page-transition'
            ? '페이지 전환 효과는 다중 페이지 이동 시 자동으로 적용됩니다.'
            : '스티키 글래스 헤더가 미리보기 상단에 활성화되어 있습니다.'
        );
      } else if (effectId === 'liquid-background' || effectId === 'morphing-shapes') {
        await get().updateSectionMotion(targetSecId, { backgroundEffect: effectId });
      } else if (
        effectId === 'magnetic-button' ||
        effectId === 'tilt-3d' ||
        effectId === 'confetti' ||
        effectId === 'rubber-band' ||
        effectId === 'optimistic-ui' ||
        effectId === 'easter-egg' ||
        effectId === 'image-distortion' ||
        effectId === 'image-trail'
      ) {
        await get().updateSectionMotion(targetSecId, { interaction: effectId });
      } else {
        await get().updateSectionMotion(targetSecId, { entrance: effectId });
      }

      window.location.hash = 'editor';
      set({
        view: 'editor',
        activeProjectId: active.id,
        activePageId: page.id,
        selectedSectionId: targetSecId,
        interactiveMode: true,
        replayKey: get().replayKey + 1,
      });
      get().pushToast('success', `"${effectId}" 효과를 현재 프로젝트 섹션에 적용했습니다.`);
    },

    uploadAssetToActiveProject: async (file, role = 'hero') => {
      const active = getActiveProjectFromState(get());
      if (!active) return null;
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const isGlb = /\.(glb|gltf)$/i.test(file.name);
        const asset: ProjectAsset = {
          id: uid('asset'),
          name: file.name,
          mimeType: file.type || (isGlb ? 'model/gltf-binary' : 'image/png'),
          kind: isGlb ? 'model3d' : file.type.startsWith('video/') ? 'video' : 'image',
          size: file.size,
          role: isGlb ? 'model3d' : role,
          createdAt: new Date().toISOString(),
        };
        await saveAssetData(asset.id, dataUrl);
        const saved = await projectRepository.save({
          ...active,
          assets: [asset, ...active.assets],
        });
        const projects = await projectRepository.list();
        set((s) => ({
          projects,
          assetDataMap: { ...s.assetDataMap, [asset.id]: dataUrl },
          lastSavedAt: saved.updatedAt,
        }));
        get().pushToast('success', `"${file.name}" 파일이 업로드 및 저장되었습니다.`);
        return asset;
      } catch (err) {
        get().pushToast('error', `파일 업로드 실패: ${(err as Error).message}`);
        return null;
      }
    },

    addGeneratedImageToActiveProject: async (name, dataUrl, bindToHero = true) => {
      let active = getActiveProjectFromState(get());
      if (!active) {
        active = await get().createProjectFromTemplate(STUDIO_TEMPLATES[0]);
      }
      const asset: ProjectAsset = {
        id: uid('asset'),
        name,
        mimeType: dataUrl.startsWith('data:image/svg') ? 'image/svg+xml' : 'image/png',
        kind: 'image',
        size: Math.round((dataUrl.length * 3) / 4),
        role: 'hero',
        createdAt: new Date().toISOString(),
      };
      await saveAssetData(asset.id, dataUrl);
      const nextDesign = cloneDesign(active.design);
      if (bindToHero && nextDesign.pages[0]?.sections[0]) {
        nextDesign.pages[0].sections[0].assetId = asset.id;
        if (nextDesign.pages[0].sections[0].layout === 'centered') {
          nextDesign.pages[0].sections[0].layout = 'split-right';
        }
      }
      const saved = await projectRepository.save({
        ...active,
        assets: [asset, ...active.assets],
        design: nextDesign,
      });
      const projects = await projectRepository.list();
      window.location.hash = 'editor';
      set((s) => ({
        projects,
        activeProjectId: saved.id,
        view: 'editor',
        assetDataMap: { ...s.assetDataMap, [asset.id]: dataUrl },
        lastSavedAt: saved.updatedAt,
      }));
      get().pushToast('success', 'AI 생성 이미지를 프로젝트 히어로 섹션에 바로 연결했습니다!');
      return asset;
    },

    addModel3DAssetToActiveProject: async (name, dataUrl) => {
      let active = getActiveProjectFromState(get());
      if (!active) {
        active = await get().createProjectFromTemplate(STUDIO_TEMPLATES[0]);
      }
      const asset: ProjectAsset = {
        id: uid('glb'),
        name,
        mimeType: 'model/gltf-binary',
        kind: 'model3d',
        size: Math.round((dataUrl.length * 3) / 4),
        role: 'model3d',
        createdAt: new Date().toISOString(),
      };
      await saveAssetData(asset.id, dataUrl);
      const saved = await projectRepository.save({
        ...active,
        assets: [asset, ...active.assets],
      });
      const projects = await projectRepository.list();
      set((s) => ({
        projects,
        activeProjectId: saved.id,
        assetDataMap: { ...s.assetDataMap, [asset.id]: dataUrl },
        lastSavedAt: saved.updatedAt,
      }));
      return asset;
    },

    attach3DSceneToActiveProject: async (scene3d, blenderScript) => {
      let active = getActiveProjectFromState(get());
      if (!active) {
        active = await get().createProjectFromTemplate(STUDIO_TEMPLATES[0]);
      }
      const nextDesign = cloneDesign(active.design);
      const page = nextDesign.pages[0];
      if (!page) return;
      const existing3d = page.sections.find((s) => s.type === 'scene3d');
      let targetId: string;
      if (existing3d) {
        existing3d.scene3d = scene3d;
        targetId = existing3d.id;
      } else {
        const newSec = createDefaultSection('scene3d', page.sections.length + 1);
        newSec.scene3d = scene3d;
        page.sections.splice(Math.min(1, page.sections.length), 0, newSec);
        targetId = newSec.id;
      }

      const saved = await projectRepository.save({
        ...active,
        blenderScript: blenderScript ?? active.blenderScript,
        design: nextDesign,
      });
      const projects = await projectRepository.list();
      window.location.hash = 'editor';
      set({
        projects,
        activeProjectId: saved.id,
        activePageId: page.id,
        selectedSectionId: targetId,
        view: 'editor',
        interactiveMode: true,
        lastSavedAt: saved.updatedAt,
        replayKey: get().replayKey + 1,
      });
      get().pushToast('success', '실시간 3D 오브젝트를 웹사이트에 삽입했습니다! 드래그해 회전해 보세요.');
    },

    removeAssetFromActiveProject: async (assetId) => {
      const active = getActiveProjectFromState(get());
      if (!active) return;
      await deleteAssetData(assetId);
      const nextPages = active.design.pages.map((p) => ({
        ...p,
        sections: p.sections.map((s) =>
          s.assetId === assetId ? { ...s, assetId: undefined } : s
        ),
      }));
      const saved = await projectRepository.save({
        ...active,
        assets: active.assets.filter((a) => a.id !== assetId),
        design: { ...active.design, pages: nextPages },
      });
      const projects = await projectRepository.list();
      set((s) => {
        const nextMap = { ...s.assetDataMap };
        delete nextMap[assetId];
        return { projects, assetDataMap: nextMap, lastSavedAt: saved.updatedAt };
      });
      get().pushToast('info', '에셋을 삭제했습니다.');
    },

    assignAssetToSection: async (sectionId, assetId) => {
      await get().updateSection(sectionId, (sec) => ({ ...sec, assetId }));
      get().pushToast(
        'success',
        assetId ? '선택한 섹션에 미디어 파일을 연결했습니다.' : '섹션 미디어 연결을 해제했습니다.'
      );
    },
  };
});
