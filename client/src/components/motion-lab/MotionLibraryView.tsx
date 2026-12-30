import React, { useRef, useState } from 'react';
import {
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Wand2,
  Move,
  Sliders,
} from 'lucide-react';
import { MOTION_REGISTRY_LIST } from '../../motion/registry';
import type { ImplementedMotionId, MotionCategory, MotionRegistryEntry } from '../../types/motion';
import { useStudioStore } from '../../store/useStudioStore';
import { useReducedMotionPref } from '../../motion/hooks/useReducedMotionPref';
import {
  ConfettiBurst,
  ControlledParallax,
  CursorContext,
  EasterEggTrigger,
  HorizontalScrollTrack,
  ImageDistortion,
  ImageTrail,
  InfiniteMarquee,
  LiquidBackground,
  MagneticButton,
  MorphingShapes,
  OptimisticAction,
  PageTransition,
  RubberBand,
  ScrollPinningStory,
  ScrollZoom,
  SplitTextMotion,
  StaggeredScroll,
  StickyHeader,
  TextMaskReveal,
  TiltCard3D,
  VideoScrubbing,
} from '../../motion/components';

const CATEGORIES: { id: 'all' | MotionCategory; label: string }[] = [
  { id: 'all', label: '전체 (22)' },
  { id: 'webgl-3d', label: '3D · 셰이더' },
  { id: 'pointer', label: '마우스 · 커서' },
  { id: 'typography', label: '타이포그래피' },
  { id: 'scroll', label: '스크롤 모션' },
  { id: 'micro-interaction', label: '마이크로 인터랙션' },
  { id: 'layout', label: '레이아웃 · 전환' },
];

export const MotionLibraryView: React.FC = () => {
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const applyMotionEffectToActive = useStudioStore((s) => s.applyMotionEffectToActive);
  const pushToast = useStudioStore((s) => s.pushToast);

  const reducedMotion = useReducedMotionPref(reducedMotionOverride);
  const [category, setCategory] = useState<'all' | MotionCategory>('all');
  const [selectedId, setSelectedId] = useState<ImplementedMotionId>('liquid-background');
  const [replayKey, setReplayKey] = useState(1);
  const [demoPageIdx, setDemoPageIdx] = useState(0);
  const [zoomScrub, setZoomScrub] = useState(0.5);
  const [customProps, setCustomProps] = useState<
    Record<string, Record<string, number | string | boolean>>
  >({});
  const cursorStageRef = useRef<HTMLDivElement | null>(null);

  const selectedEntry: MotionRegistryEntry =
    MOTION_REGISTRY_LIST.find((m) => m.id === selectedId) ?? MOTION_REGISTRY_LIST[0];

  const mergedProps = {
    ...selectedEntry.defaultProps,
    ...(customProps[selectedId] ?? {}),
  };

  const setPropVal = (key: string, val: number | string | boolean) => {
    setCustomProps((prev) => ({
      ...prev,
      [selectedId]: { ...(prev[selectedId] ?? {}), [key]: val },
    }));
  };

  const filtered = MOTION_REGISTRY_LIST.filter(
    (entry) => category === 'all' || entry.category === category
  );

  const renderLiveDemo = () => {
    switch (selectedId) {
      case 'page-transition':
        return (
          <div className="flex h-72 w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-black/50 p-5">
            <div className="flex items-center gap-2">
              {['홈 화면', '스튜디오 소개', '프로젝트 문의'].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setDemoPageIdx(idx)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    demoPageIdx === idx
                      ? 'bg-violet-600 text-white'
                      : 'bg-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <PageTransition
              pageKey={`demo-page-${demoPageIdx}`}
              duration={Number(mergedProps.duration ?? 0.5)}
              variant={
                (mergedProps.variant as 'curtain' | 'blur-zoom' | 'slide-up') ?? 'blur-zoom'
              }
              reducedMotion={reducedMotion}
              className="flex-1 pt-4"
            >
              <div className="flex h-44 flex-col justify-center rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-950/70 via-slate-900 to-sky-950/60 p-6">
                <span className="font-mono-code text-[10px] text-sky-300">
                  SCENE 0{demoPageIdx + 1}
                </span>
                <h3 className="font-display mt-1 text-2xl font-bold text-white">
                  {['시네마틱 메인 홈', '크리에이티브 스튜디오', '실시간 협업 문의'][demoPageIdx]}
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  위 탭을 눌러 페이지 전환 스타일(블러 줌 / 커튼 / 슬라이드 업)을 비교해 보세요.
                </p>
              </div>
            </PageTransition>
          </div>
        );

      case 'sticky-header':
        return (
          <div className="h-72 w-full overflow-y-auto rounded-2xl border border-white/15 bg-[#070912]">
            <StickyHeader
              title="MOTION AI STUDIO"
              blurStrength={Number(mergedProps.blurStrength ?? 16)}
              compactOnScroll={Boolean(mergedProps.compactOnScroll ?? true)}
              reducedMotion={reducedMotion}
              navItems={[
                { id: '1', label: '소개' },
                { id: '2', label: '기능' },
                { id: '3', label: '문의' },
              ]}
              onNavClick={(id) => pushToast('info', `스티키 헤더 메뉴 #${id} 클릭됨`)}
            />
            <div className="space-y-4 p-6">
              <p className="text-xs text-sky-300">
                ↓ 이 박스 내부를 아래로 스크롤하면 상단 헤더가 글래스 블러로 압축 고정됩니다.
              </p>
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-xs text-slate-300"
                >
                  스크롤 테스트 섹션 #{n} — 상단 네비게이션의 높이 및 네온 테두리 변화를 확인하세요.
                </div>
              ))}
            </div>
          </div>
        );

      case 'optimistic-ui':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-black/40 p-6">
            <OptimisticAction
              label="프로젝트 추천하기"
              latencyMs={Number(mergedProps.latencyMs ?? 550)}
              simulateRollback={Boolean(mergedProps.simulateRollback ?? false)}
              reducedMotion={reducedMotion}
            />
            <p className="text-xs text-slate-400">
              우측에서 &ldquo;실패 시 롤백 테스트&rdquo;를 켜면 네트워크 오류 복구 동작도 체험할 수 있습니다.
            </p>
          </div>
        );

      case 'easter-egg':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-black/40 p-6">
            <EasterEggTrigger
              tapCountToUnlock={Number(mergedProps.tapCountToUnlock ?? 3)}
              reducedMotion={reducedMotion}
              onUnlock={() => pushToast('success', '히든 이스터 에그 모드가 해제되었습니다!')}
            />
          </div>
        );

      case 'image-distortion':
        return (
          <div className="h-72 w-full">
            <ImageDistortion
              strength={Number(mergedProps.strength ?? 26)}
              rgbShift={Number(mergedProps.rgbShift ?? 4)}
              reducedMotion={reducedMotion}
              className="h-full w-full"
            />
          </div>
        );

      case 'scroll-zoom':
        return (
          <div className="flex h-72 w-full flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-4">
            <ScrollZoom
              maxScale={Number(mergedProps.maxScale ?? 1.24)}
              manualProgress={zoomScrub}
              reducedMotion={reducedMotion}
              className="flex-1"
            >
              <div className="flex h-48 items-center justify-center rounded-xl bg-gradient-to-br from-violet-900/80 via-slate-900 to-sky-900/80 text-center">
                <div>
                  <span className="font-mono-code text-[10px] text-sky-300">GSAP SCROLL ZOOM</span>
                  <div className="font-display mt-1 text-xl font-bold text-white">
                    스크롤에 맞춰 확대되는 비주얼 프레임
                  </div>
                </div>
              </div>
            </ScrollZoom>
            <div className="flex items-center gap-3 px-1 text-xs">
              <span className="text-slate-400">스크롤 시뮬레이션</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={zoomScrub}
                onChange={(e) => setZoomScrub(Number(e.target.value))}
                className="flex-1 accent-violet-500"
              />
            </div>
          </div>
        );

      case 'horizontal-scroll':
        return (
          <div className="flex h-72 w-full flex-col justify-center rounded-2xl border border-white/10 bg-black/40 p-5">
            <HorizontalScrollTrack
              items={[]}
              speed={Number(mergedProps.speed ?? 1.2)}
              reducedMotion={reducedMotion}
            />
          </div>
        );

      case 'scroll-pinning':
        return (
          <div className="h-72 w-full overflow-y-auto rounded-2xl border border-white/10 bg-black/40 p-4">
            <ScrollPinningStory chapters={[]} reducedMotion={reducedMotion} />
          </div>
        );

      case 'video-scrubbing':
        return (
          <div className="flex h-72 w-full flex-col justify-center rounded-2xl border border-white/10 bg-black/40 p-4">
            <VideoScrubbing reducedMotion={reducedMotion} />
          </div>
        );

      case 'image-trail':
        return (
          <div className="h-72 w-full">
            <ImageTrail
              threshold={Number(mergedProps.threshold ?? 55)}
              maxItems={Number(mergedProps.maxItems ?? 7)}
              reducedMotion={reducedMotion}
              className="h-full"
            />
          </div>
        );

      case 'liquid-background':
        return (
          <div className="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15">
            <LiquidBackground
              primaryColor="#8b5cf6"
              secondaryColor="#38bdf8"
              deepColor="#080614"
              speed={Number(mergedProps.speed ?? 1)}
              distortion={Number(mergedProps.distortion ?? 0.55)}
              reducedMotion={reducedMotion}
            />
            <div className="relative z-10 text-center">
              <span className="font-mono-code rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[10px] tracking-widest text-sky-200 uppercase backdrop-blur-md">
                THREE.JS GLSL 셰이더
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-white">
                마우스를 움직여 실시간 3D 오로라 파동을 확인하세요
              </h3>
            </div>
          </div>
        );

      case 'magnetic-button':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-black/40">
            <p className="text-xs text-slate-400">
              커서를 버튼 주변으로 천천히 움직여 자석 물리 반응을 테스트해 보세요
            </p>
            <MagneticButton
              strength={Number(mergedProps.strength ?? 0.38)}
              radius={Number(mergedProps.radius ?? 120)}
              reducedMotion={reducedMotion}
              onClick={() => pushToast('success', '마그네틱 자석 버튼 클릭 이벤트가 실행되었습니다!')}
              className="cursor-pointer rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-sky-400 px-8 py-4 text-sm font-bold text-white shadow-2xl shadow-violet-500/40"
            >
              <Sparkles className="h-4 w-4" />
              <span>마우스를 가까이 대고 클릭해 보세요</span>
            </MagneticButton>
          </div>
        );

      case 'tilt-3d':
        return (
          <div className="flex h-72 w-full items-center justify-center rounded-2xl border border-white/10 bg-black/40 p-6">
            <TiltCard3D
              maxTilt={Number(mergedProps.maxTilt ?? 14)}
              scale={Number(mergedProps.scale ?? 1.03)}
              glare={Boolean(mergedProps.glare ?? true)}
              reducedMotion={reducedMotion}
              className="w-full max-w-sm rounded-2xl"
            >
              <div className="rounded-2xl border border-violet-400/35 bg-gradient-to-br from-violet-950/90 via-slate-900 to-sky-950/80 p-6 shadow-2xl">
                <span className="font-mono-code text-[10px] tracking-widest text-sky-300 uppercase">
                  3D 틸트 + 홀로그램 반사광
                </span>
                <h3 className="font-display mt-2 text-xl font-bold text-white">
                  입체 공간 홀로그램 카드
                </h3>
                <p className="mt-2 text-xs text-slate-300">
                  포인터 좌표에 따라 실시간 3D 원근 회전과 반사광이 연산됩니다.
                </p>
              </div>
            </TiltCard3D>
          </div>
        );

      case 'text-mask-reveal':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-5 rounded-2xl border border-white/10 bg-black/40 p-6 text-center">
            <TextMaskReveal
              as="h3"
              text="GSAP 마스크 리빌로 떠오르는 타이틀"
              duration={Number(mergedProps.duration ?? 0.85)}
              skew={Number(mergedProps.skew ?? 4)}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
              className="font-display text-2xl font-bold text-white sm:text-4xl"
            />
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/20 px-4 py-1.5 text-xs font-medium text-violet-100 hover:bg-violet-500/35"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>등장 효과 다시 재생</span>
            </button>
          </div>
        );

      case 'split-text':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-5 rounded-2xl border border-white/10 bg-black/40 p-6 text-center">
            <SplitTextMotion
              as="h3"
              text="살아 움직이는 키네틱 타이포그래피"
              mode={mergedProps.mode === 'chars' ? 'chars' : 'words'}
              stagger={Number(mergedProps.stagger ?? 0.055)}
              duration={Number(mergedProps.duration ?? 0.55)}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
              className="font-display text-2xl font-bold tracking-wide text-white sm:text-4xl"
            />
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/20 px-4 py-1.5 text-xs font-medium text-sky-100 hover:bg-sky-500/35"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>스플릿 텍스트 다시 재생</span>
            </button>
          </div>
        );

      case 'staggered-scroll':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-black/40 p-6">
            <StaggeredScroll
              stagger={Number(mergedProps.stagger ?? 0.1)}
              distance={Number(mergedProps.distance ?? 32)}
              duration={Number(mergedProps.duration ?? 0.65)}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
              className="grid w-full max-w-xl grid-cols-3 gap-3"
            >
              {['레이어 01', '레이어 02', '레이어 03'].map((label, i) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/12 bg-white/[0.05] p-4 text-center"
                >
                  <div className="font-mono-code text-[10px] text-sky-300">0{i + 1}</div>
                  <div className="font-display mt-1 text-sm font-bold text-white">{label}</div>
                </div>
              ))}
            </StaggeredScroll>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/20 px-4 py-1.5 text-xs text-violet-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>순차 등장 다시 재생</span>
            </button>
          </div>
        );

      case 'controlled-parallax':
        return (
          <div className="flex h-72 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-6">
            <ControlledParallax
              depth={Number(mergedProps.depth ?? 40)}
              smoothing={Number(mergedProps.smoothing ?? 0.14)}
              reducedMotion={reducedMotion}
              className="w-full max-w-md"
            >
              <div className="rounded-2xl border border-sky-400/35 bg-gradient-to-br from-slate-900 to-violet-950/80 p-6 text-center shadow-2xl">
                <span className="font-mono-code text-[10px] text-sky-300">GSAP 패럴랙스</span>
                <h3 className="font-display mt-2 text-lg font-bold text-white">
                  마우스를 움직여 입체 깊이감을 느껴 보세요
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  GSAP 보간 엔진이 스크롤과 포인터 깊이에 부드럽게 반응합니다.
                </p>
              </div>
            </ControlledParallax>
          </div>
        );

      case 'infinite-marquee':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/40 px-4">
            <InfiniteMarquee
              items={[
                '모션 AI 스튜디오',
                'WebGL 3D 셰이더',
                'GSAP 타임라인',
                '3D 입체 틸트',
                '탄성 물리 UI',
                '부드러운 스크롤',
              ]}
              speed={Number(mergedProps.speed ?? 22)}
              pauseOnHover={Boolean(mergedProps.pauseOnHover ?? true)}
              reducedMotion={reducedMotion}
            />
            <p className="mt-4 text-xs text-slate-400">
              흐르는 리본 위에 마우스를 올리면 부드럽게 일시정지됩니다.
            </p>
          </div>
        );

      case 'cursor-context':
        return (
          <div
            ref={cursorStageRef}
            className="relative flex h-72 w-full flex-wrap items-center justify-center gap-4 overflow-hidden rounded-2xl border border-white/15 bg-black/50 p-6"
          >
            <CursorContext
              containerRef={cursorStageRef}
              enabled
              size={Number(mergedProps.size ?? 34)}
              showRing={Boolean(mergedProps.showRing ?? true)}
              reducedMotion={reducedMotion}
            />
            {['탐색하기', '드래그', '실행'].map((tag) => (
              <div
                key={tag}
                data-cursor-label={tag}
                className="rounded-2xl border border-white/15 bg-white/[0.05] px-7 py-5 text-xs font-bold text-white"
              >
                마우스 올리기: {tag}
              </div>
            ))}
          </div>
        );

      case 'confetti':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-black/40">
            <ConfettiBurst
              particleCount={Number(mergedProps.particleCount ?? 55)}
              spread={Number(mergedProps.spread ?? 75)}
              reducedMotion={reducedMotion}
            >
              {(trigger) => (
                <button
                  type="button"
                  onClick={(e) => {
                    trigger(e);
                    pushToast('success', '네온 컨페티 파티클이 발사되었습니다!');
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-600 via-violet-600 to-sky-500 px-7 py-3.5 text-sm font-bold text-white shadow-xl"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>클릭해서 네온 컨페티 폭죽 터뜨리기</span>
                </button>
              )}
            </ConfettiBurst>
            <p className="text-xs text-slate-400">HTML5 Canvas 60FPS 커스텀 물리 파티클 엔진</p>
          </div>
        );

      case 'morphing-shapes':
        return (
          <div className="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#070811]">
            <MorphingShapes
              primaryColor="#8b5cf6"
              secondaryColor="#38bdf8"
              speed={Number(mergedProps.speed ?? 8)}
              opacity={Number(mergedProps.opacity ?? 0.55)}
              reducedMotion={reducedMotion}
            />
            <div className="relative z-10 text-center">
              <span className="font-mono-code text-[10px] tracking-widest text-violet-200 uppercase">
                유기적 SVG 모핑
              </span>
              <h3 className="font-display mt-2 text-2xl font-bold text-white">
                호흡하듯 변형되는 앰비언트 배경
              </h3>
            </div>
          </div>
        );

      case 'rubber-band':
        return (
          <div className="flex h-72 w-full flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-black/40">
            <RubberBand
              elasticity={Number(mergedProps.elasticity ?? 0.45)}
              maxDrag={Number(mergedProps.maxDrag ?? 44)}
              reducedMotion={reducedMotion}
            >
              <div className="flex items-center gap-3 rounded-2xl border border-sky-400/45 bg-gradient-to-br from-violet-900/80 to-sky-900/70 px-7 py-5 text-white shadow-2xl">
                <Move className="h-5 w-5 text-sky-300" />
                <div>
                  <div className="font-display text-sm font-bold">카드를 잡아당겨 보세요!</div>
                  <div className="text-[11px] text-sky-200/80">
                    놓으면 스프링 탄성으로 원위치 복원됩니다
                  </div>
                </div>
              </div>
            </RubberBand>
          </div>
        );
    }
  };

  return (
    <div className="studio-grid-bg min-h-[calc(100vh-3.5rem)] px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
              <Wand2 className="h-4 w-4" />
              <span>모션 레지스트리 · 실시간 체험 플레이그라운드</span>
            </div>
            <h1 className="font-display mt-1 text-3xl font-bold text-white">
              모션 라이브러리 (전체 22종 구현 완료)
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              22가지 모든 모션이 독립 컴포넌트로 작동합니다. 아래에서 효과를 클릭해 속성을 조정하고 내 프로젝트에 바로 적용해 보세요.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat.id
                    ? 'bg-violet-600 text-white'
                    : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* 실시간 인터랙션 체험 스테이지 */}
        <div className="glass-panel grid grid-cols-1 gap-6 rounded-2xl p-6 lg:grid-cols-12">
          <div className="lg:col-span-8">{renderLiveDemo()}</div>
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    실시간 작동 중
                  </span>
                  <span className="font-mono-code text-[10px] text-sky-300 uppercase">
                    {selectedEntry.engine}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-xl font-bold text-white">
                  {selectedEntry.koreanLabel}
                </h2>
                <div className="text-xs text-violet-300/90">{selectedEntry.name}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {selectedEntry.description}
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-white/10 bg-black/40 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-300">
                  <Sliders className="h-3.5 w-3.5" />
                  <span>실시간 속성 조절</span>
                </div>
                {selectedEntry.propSchema.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    이 효과는 별도 수치 설정 없이 바로 체험하고 적용할 수 있습니다.
                  </p>
                ) : (
                  selectedEntry.propSchema.map((prop) => {
                    const val = mergedProps[prop.key];
                    if (prop.type === 'number') {
                      return (
                        <div key={prop.key}>
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="text-slate-300">{prop.label}</span>
                            <span className="font-mono-code text-sky-300">
                              {String(val)}
                              {prop.unit ?? ''}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={prop.min}
                            max={prop.max}
                            step={prop.step}
                            value={Number(val)}
                            onChange={(e) => setPropVal(prop.key, Number(e.target.value))}
                            className="w-full accent-violet-500"
                          />
                        </div>
                      );
                    }
                    if (prop.type === 'boolean') {
                      return (
                        <div key={prop.key} className="flex items-center justify-between">
                          <span className="text-xs text-slate-300">{prop.label}</span>
                          <button
                            type="button"
                            onClick={() => setPropVal(prop.key, !Boolean(val))}
                            className={`cursor-pointer rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                              Boolean(val)
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-white/10 text-slate-400'
                            }`}
                          >
                            {Boolean(val) ? '켜짐' : '꺼짐'}
                          </button>
                        </div>
                      );
                    }
                    if (prop.type === 'select' && prop.options) {
                      return (
                        <div key={prop.key}>
                          <label className="mb-1 block text-xs text-slate-300">{prop.label}</label>
                          <select
                            value={String(val)}
                            onChange={(e) => {
                              setPropVal(prop.key, e.target.value);
                              setReplayKey((k) => k + 1);
                            }}
                            className="w-full rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                          >
                            {prop.options.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    }
                    return null;
                  })
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void applyMotionEffectToActive(selectedId)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 py-3 text-xs font-bold text-white shadow-lg shadow-violet-600/30 hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" />
              <span>현재 프로젝트 섹션에 바로 적용하기</span>
            </button>
          </div>
        </div>

        {/* 전체 22종 카드 그리드 */}
        <section>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>카드를 클릭하면 위 체험 공간에서 즉시 테스트할 수 있습니다 ({filtered.length}종)</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((entry) => {
              const active = entry.id === selectedId;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(entry.id);
                    setReplayKey((k) => k + 1);
                  }}
                  className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    active
                      ? 'border-violet-400 bg-violet-500/20 shadow-lg shadow-violet-500/20'
                      : 'glass-card hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[10px] text-slate-400">
                      #{String(entry.order).padStart(2, '0')}
                    </span>
                    <span className="font-mono-code rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-sky-300 uppercase">
                      {entry.engine}
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <div className="font-display text-sm font-bold text-white">
                      {entry.koreanLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] text-violet-200/75">{entry.name}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
