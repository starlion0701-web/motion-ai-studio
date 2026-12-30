import React, { useMemo } from 'react';
import { Sparkles, ArrowUpRight, Move, Image as ImageIcon } from 'lucide-react';
import type { DesignJSON, DesignSection, DesignTheme } from '../types/designSchema';
import { validateDesignJSON } from './designValidator';
import {
  ConfettiBurst,
  ControlledParallax,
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
} from '../motion/components';
import { Interactive3DScene } from '../motion/components/Interactive3DScene';
import {
  ContactBookingBlock,
  FaqAccordionBlock,
  PricingSectionBlock,
} from './InteractiveWebsiteBlocks';

export interface SiteRendererProps {
  design: DesignJSON;
  activePageId?: string;
  assetDataMap: Record<string, string>;
  selectedSectionId?: string | null;
  interactiveMode?: boolean;
  inlineEditMode?: boolean;
  reducedMotion?: boolean;
  replayKey?: number;
  isCompactViewport?: boolean;
  onSelectPage?: (pageId: string) => void;
  onSelectSection?: (sectionId: string) => void;
  onInlineUpdateSection?: (
    sectionId: string,
    patch: Partial<Pick<DesignSection, 'eyebrow' | 'headline' | 'subheadline' | 'ctaLabel'>>
  ) => void;
  onActionFeedback?: (message: string) => void;
}

function getRadiusClass(radius: DesignTheme['borderRadius']): string {
  if (radius === 'sharp') return 'rounded-md';
  if (radius === 'pill') return 'rounded-3xl';
  return 'rounded-2xl';
}

function getPaddingClass(paddingY: DesignSection['paddingY'], compact: boolean): string {
  if (compact) {
    if (paddingY === 'compact') return 'py-6 px-4';
    if (paddingY === 'spacious') return 'py-14 px-4';
    return 'py-10 px-4';
  }
  if (paddingY === 'compact') return 'py-8 px-8';
  if (paddingY === 'spacious') return 'py-24 px-10';
  return 'py-16 px-10';
}

function renderHeadline(
  section: DesignSection,
  theme: DesignTheme,
  reducedMotion: boolean,
  replayKey: number,
  isHero: boolean,
  isCompactViewport: boolean,
  inlineEditMode: boolean,
  onCommit: (val: string) => void
) {
  const sizeClass = isHero
    ? isCompactViewport
      ? 'text-3xl leading-tight'
      : 'text-4xl lg:text-6xl leading-[1.08]'
    : isCompactViewport
      ? 'text-2xl leading-tight'
      : 'text-3xl lg:text-4xl leading-tight';

  const fontClass =
    theme.fontDisplay === 'Syne' ? 'font-editorial font-extrabold' : 'font-display font-bold';
  const commonClass = `${sizeClass} ${fontClass} tracking-tight`;

  if (inlineEditMode) {
    const Tag = isHero ? 'h1' : 'h2';
    return (
      <Tag
        contentEditable
        suppressContentEditableWarning
        onClick={(e) => e.stopPropagation()}
        onBlur={(e) => {
          const text = e.currentTarget.textContent?.trim();
          if (text && text !== section.headline) onCommit(text);
        }}
        className={`${commonClass} cursor-text rounded-lg outline-1 outline-dashed outline-sky-400/60 transition-all hover:bg-white/5 focus:bg-black/40 focus:outline-2 focus:outline-sky-400`}
        title="클릭해서 메인 제목을 직접 수정하세요"
      >
        {section.headline}
      </Tag>
    );
  }

  if (section.motion.entrance === 'text-mask-reveal') {
    return (
      <TextMaskReveal
        as={isHero ? 'h1' : 'h2'}
        text={section.headline}
        duration={section.motion.duration}
        delay={section.motion.delay}
        skew={Number(section.motion.customProps.skew ?? 4)}
        reducedMotion={reducedMotion}
        replayKey={replayKey}
        className={commonClass}
      />
    );
  }

  if (section.motion.entrance === 'split-text') {
    return (
      <SplitTextMotion
        as={isHero ? 'h1' : 'h2'}
        text={section.headline}
        mode={section.motion.customProps.mode === 'chars' ? 'chars' : 'words'}
        stagger={Number(section.motion.customProps.stagger ?? 0.055)}
        duration={section.motion.duration}
        delay={section.motion.delay}
        reducedMotion={reducedMotion}
        replayKey={replayKey}
        className={commonClass}
      />
    );
  }

  return isHero ? (
    <h1 className={commonClass}>{section.headline}</h1>
  ) : (
    <h2 className={commonClass}>{section.headline}</h2>
  );
}

/**
 * Validated AI Design Compiler Renderer (Phase 3: Multi-Page + 3D/GLB + Pricing/FAQ/Contact + Inline Edit).
 */
export const SiteRenderer: React.FC<SiteRendererProps> = ({
  design,
  activePageId,
  assetDataMap,
  selectedSectionId,
  interactiveMode = true,
  inlineEditMode = false,
  reducedMotion = false,
  replayKey = 0,
  isCompactViewport = false,
  onSelectPage,
  onSelectSection,
  onInlineUpdateSection,
  onActionFeedback,
}) => {
  const compiled = useMemo(() => validateDesignJSON(design).compiledDesign, [design]);
  const { theme } = compiled;
  const page =
    compiled.pages.find((p) => p.id === activePageId) ?? compiled.pages[0];

  const radiusClass = getRadiusClass(theme.borderRadius);
  const allUploadedImages = useMemo(
    () => Object.values(assetDataMap).filter((u) => u.startsWith('data:image')),
    [assetDataMap]
  );

  // Use multi-page nav if > 1 page exists, else section jump links
  const headerNavItems = isCompactViewport
    ? []
    : compiled.pages.length > 1
      ? compiled.pages.map((pg) => ({ id: `page:${pg.id}`, label: pg.name }))
      : (page?.sections ?? [])
          .filter((s) => s.visible)
          .slice(0, 4)
          .map((s) => ({ id: `sec:${s.id}`, label: s.name }));

  const renderMediaFrame = (
    assetId: string | undefined,
    alt: string,
    section: DesignSection
  ) => {
    if (section.type === 'scene3d' || section.scene3d) {
      const cfg = section.scene3d ?? { preset: 'torus-knot' as const, autoRotate: true, speed: 1 };
      const glbUrl = cfg.modelAssetId ? assetDataMap[cfg.modelAssetId] : undefined;
      return (
        <Interactive3DScene
          preset={cfg.preset}
          glbDataUrl={glbUrl}
          primaryColor={theme.primaryAccent}
          secondaryColor={theme.secondaryAccent}
          wireframe={Boolean(cfg.wireframe)}
          autoRotate={cfg.autoRotate ?? true}
          speed={cfg.speed ?? 1.0}
          reducedMotion={reducedMotion}
          className="h-72 w-full sm:h-80"
        />
      );
    }

    const src = assetId ? assetDataMap[assetId] : undefined;
    const interaction = section.motion.interaction;

    if (section.motion.entrance === 'video-scrubbing') {
      const videoSrc = src && src.startsWith('data:video') ? src : undefined;
      return (
        <VideoScrubbing
          videoSrc={videoSrc}
          accentColor={theme.primaryAccent}
          secondaryColor={theme.secondaryAccent}
          reducedMotion={reducedMotion}
        />
      );
    }

    if (interaction === 'image-distortion') {
      return (
        <ImageDistortion
          src={src && src.startsWith('data:image') ? src : undefined}
          alt={alt}
          strength={Number(section.motion.customProps.strength ?? 26)}
          rgbShift={Number(section.motion.customProps.rgbShift ?? 4)}
          reducedMotion={reducedMotion}
          className="h-64 w-full sm:h-72"
        />
      );
    }

    if (interaction === 'image-trail') {
      return (
        <ImageTrail
          images={allUploadedImages}
          threshold={Number(section.motion.customProps.threshold ?? 55)}
          maxItems={Number(section.motion.customProps.maxItems ?? 7)}
          reducedMotion={reducedMotion}
        />
      );
    }

    const inner = src ? (
      src.startsWith('data:video') ? (
        <video
          src={src}
          autoPlay={!reducedMotion}
          loop
          muted
          playsInline
          className="h-full max-h-[380px] w-full object-cover"
        />
      ) : (
        <img
          src={src}
          alt={alt}
          className="h-full max-h-[380px] w-full object-cover"
        />
      )
    ) : (
      <div
        className="relative flex h-64 w-full flex-col items-center justify-center overflow-hidden p-6 text-center"
        style={{
          background: `radial-gradient(circle at 25% 25%, ${theme.primaryAccent}44, transparent 55%),
                       radial-gradient(circle at 80% 75%, ${theme.secondaryAccent}38, transparent 55%),
                       ${theme.surface}`,
        }}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md">
          <ImageIcon className="h-5 w-5 text-white/80" />
        </div>
        <p className="text-xs font-medium tracking-wider text-white/85">
          AI 비주얼 · 미디어 프레임
        </p>
        <p className="mt-1 text-[11px] text-slate-300/75">
          좌측 파일 탭에서 AI 이미지를 자동 생성하거나 사진을 연결할 수 있습니다
        </p>
      </div>
    );

    let frame: React.ReactNode = (
      <div
        className={`relative overflow-hidden border border-white/15 shadow-2xl ${radiusClass}`}
        style={{ backgroundColor: theme.surface }}
      >
        {inner}
      </div>
    );

    if (section.motion.entrance === 'scroll-zoom') {
      frame = (
        <ScrollZoom
          maxScale={Number(section.motion.customProps.maxScale ?? 1.24)}
          reducedMotion={reducedMotion}
        >
          {frame}
        </ScrollZoom>
      );
    }

    if (interaction === 'rubber-band') {
      return (
        <RubberBand elasticity={0.45} maxDrag={42} reducedMotion={reducedMotion}>
          <div className="relative">
            {frame}
            <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[10px] font-medium text-cyan-200 backdrop-blur-md">
              <Move className="h-3 w-3" />
              드래그해 탄성 체험
            </div>
          </div>
        </RubberBand>
      );
    }

    return (
      <TiltCard3D
        maxTilt={12}
        scale={1.02}
        glare
        reducedMotion={reducedMotion}
        className={radiusClass}
        cursorLabel="미리보기"
      >
        {frame}
      </TiltCard3D>
    );
  };

  const renderPrimaryButton = (section: DesignSection) => {
    if (section.motion.interaction === 'optimistic-ui') {
      return (
        <OptimisticAction
          label={section.ctaLabel || '좋아요 · 즉시 반응'}
          latencyMs={Number(section.motion.customProps.latencyMs ?? 550)}
          simulateRollback={Boolean(section.motion.customProps.simulateRollback ?? false)}
          accentColor={theme.primaryAccent}
          reducedMotion={reducedMotion}
          onComplete={(liked, rolledBack) =>
            onActionFeedback?.(
              rolledBack
                ? '옵티미스틱 UI: 서버 실패 시뮬레이션으로 안전 롤백되었습니다.'
                : `옵티미스틱 UI: "${liked ? '추천 완료' : '추천 취소'}"가 즉시 반영되었습니다.`
            )
          }
        />
      );
    }

    if (section.motion.interaction === 'easter-egg') {
      return (
        <EasterEggTrigger
          tapCountToUnlock={Number(section.motion.customProps.tapCountToUnlock ?? 3)}
          reducedMotion={reducedMotion}
          onUnlock={() => onActionFeedback?.('이스터 에그 히든 모드가 해제되었습니다!')}
        />
      );
    }

    if (!section.ctaLabel) return null;

    const btnStyle: React.CSSProperties = {
      background: `linear-gradient(135deg, ${theme.primaryAccent}, ${theme.secondaryAccent})`,
      boxShadow: `0 12px 30px -10px ${theme.primaryAccent}99`,
    };

    const buttonClasses = `px-6 py-3 text-sm font-semibold text-white cursor-pointer ${
      theme.borderRadius === 'sharp' ? 'rounded-md' : 'rounded-full'
    }`;

    if (section.motion.interaction === 'confetti') {
      return (
        <ConfettiBurst
          particleCount={Number(section.motion.customProps.particleCount ?? 60)}
          spread={Number(section.motion.customProps.spread ?? 75)}
          colors={[theme.primaryAccent, theme.secondaryAccent, '#ffffff', '#f472b6']}
          reducedMotion={reducedMotion}
        >
          {(trigger) => (
            <MagneticButton
              strength={0.32}
              reducedMotion={reducedMotion}
              cursorLabel="축하"
              style={btnStyle}
              className={buttonClasses}
              onClick={(e) => {
                e.stopPropagation();
                trigger(e);
                onActionFeedback?.(`"${section.ctaLabel}" 네온 컨페티 효과가 실행되었습니다!`);
              }}
            >
              <Sparkles className="h-4 w-4" />
              {section.ctaLabel}
            </MagneticButton>
          )}
        </ConfettiBurst>
      );
    }

    return (
      <MagneticButton
        strength={Number(section.motion.customProps.strength ?? 0.36)}
        radius={Number(section.motion.customProps.radius ?? 120)}
        reducedMotion={reducedMotion}
        cursorLabel="실행"
        style={btnStyle}
        className={buttonClasses}
        onClick={(e) => {
          e.stopPropagation();
          onActionFeedback?.(`"${section.ctaLabel}" 마그네틱 버튼 클릭됨`);
        }}
      >
        <span>{section.ctaLabel}</span>
        <ArrowUpRight className="h-4 w-4" />
      </MagneticButton>
    );
  };

  return (
    <div
      className="relative min-h-full w-full overflow-x-hidden"
      style={{
        backgroundColor: theme.background,
        color: theme.textPrimary,
        fontFamily: `'${theme.fontBody}', sans-serif`,
      }}
    >
      {/* Motion #3: Sticky Glass Header with Working Multi-Page Navigation */}
      <StickyHeader
        title={compiled.meta.title}
        accentColor={theme.primaryAccent}
        backgroundColor={theme.background}
        blurStrength={16}
        compactOnScroll
        reducedMotion={reducedMotion}
        navItems={headerNavItems}
        onNavClick={(target) => {
          if (target.startsWith('page:')) {
            onSelectPage?.(target.slice(5));
          } else if (target.startsWith('sec:')) {
            onSelectSection?.(target.slice(4));
          }
        }}
      />

      {/* Motion #1: Page Transition around page content */}
      <PageTransition
        pageKey={page?.id ?? 'default'}
        duration={0.45}
        variant="blur-zoom"
        accentColor={theme.primaryAccent}
        reducedMotion={reducedMotion}
      >
        <div>
          {(page?.sections ?? [])
            .filter((s) => s.visible)
            .map((section) => {
              const isSelected = selectedSectionId === section.id;
              const isHero = section.type === 'hero';
              const isSplit =
                !isCompactViewport &&
                (section.layout === 'split-left' || section.layout === 'split-right');
              const isCentered = section.layout === 'centered' || !isSplit;

              const sectionBody = (() => {
                if (section.type === 'marquee') {
                  return (
                    <div className="mx-auto max-w-6xl">
                      <div className="mb-3 text-center">
                        <span
                          className="font-mono-code text-[10px] font-semibold tracking-[0.25em] uppercase"
                          style={{ color: theme.secondaryAccent }}
                        >
                          {section.eyebrow}
                        </span>
                      </div>
                      <InfiniteMarquee
                        items={section.items.map((it) => it.title)}
                        speed={Number(section.motion.customProps.speed ?? 22)}
                        pauseOnHover={Boolean(section.motion.customProps.pauseOnHover ?? true)}
                        accentColor={theme.primaryAccent}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  );
                }

                if (section.motion.entrance === 'horizontal-scroll') {
                  return (
                    <div className="relative z-10 mx-auto max-w-6xl">
                      <div className="mb-8 text-center">
                        <span
                          className="font-mono-code text-[11px] font-semibold tracking-widest uppercase"
                          style={{ color: theme.secondaryAccent }}
                        >
                          {section.eyebrow}
                        </span>
                        <h2 className="font-display mt-2 text-3xl font-bold text-white">
                          {section.headline}
                        </h2>
                        {section.subheadline && (
                          <p className="mt-2 text-sm" style={{ color: theme.textMuted }}>
                            {section.subheadline}
                          </p>
                        )}
                      </div>
                      <HorizontalScrollTrack
                        items={section.items}
                        speed={Number(section.motion.customProps.speed ?? 1.2)}
                        accentColor={theme.secondaryAccent}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  );
                }

                if (section.motion.entrance === 'scroll-pinning') {
                  return (
                    <div className="relative z-10 mx-auto max-w-6xl">
                      <div className="mb-8 text-center">
                        <span
                          className="font-mono-code text-[11px] font-semibold tracking-widest uppercase"
                          style={{ color: theme.secondaryAccent }}
                        >
                          {section.eyebrow}
                        </span>
                        <h2 className="font-display mt-2 text-3xl font-bold text-white">
                          {section.headline}
                        </h2>
                      </div>
                      <ScrollPinningStory
                        chapters={section.items}
                        accentColor={theme.primaryAccent}
                        secondaryColor={theme.secondaryAccent}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  );
                }

                const textColumn = (
                  <div className={isCentered ? 'mx-auto max-w-3xl text-center' : 'text-left'}>
                    <div
                      contentEditable={inlineEditMode}
                      suppressContentEditableWarning
                      onClick={(e) => {
                        if (inlineEditMode) e.stopPropagation();
                      }}
                      onBlur={(e) => {
                        if (!inlineEditMode) return;
                        const val = e.currentTarget.textContent?.trim();
                        if (val && val !== section.eyebrow) {
                          onInlineUpdateSection?.(section.id, { eyebrow: val });
                        }
                      }}
                      className={`mb-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase backdrop-blur-md ${
                        inlineEditMode ? 'cursor-text outline-1 outline-dashed outline-sky-400/60' : ''
                      }`}
                      style={{ color: theme.secondaryAccent }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: theme.primaryAccent }}
                      />
                      {section.eyebrow}
                    </div>

                    {renderHeadline(
                      section,
                      theme,
                      reducedMotion,
                      replayKey,
                      isHero,
                      isCompactViewport,
                      inlineEditMode,
                      (val) => onInlineUpdateSection?.(section.id, { headline: val })
                    )}

                    {section.subheadline && (
                      <p
                        contentEditable={inlineEditMode}
                        suppressContentEditableWarning
                        onClick={(e) => {
                          if (inlineEditMode) e.stopPropagation();
                        }}
                        onBlur={(e) => {
                          if (!inlineEditMode) return;
                          const val = e.currentTarget.textContent?.trim();
                          if (val !== undefined && val !== section.subheadline) {
                            onInlineUpdateSection?.(section.id, { subheadline: val });
                          }
                        }}
                        className={`mt-4 text-sm leading-relaxed md:text-base ${
                          isCentered ? 'mx-auto max-w-2xl' : 'max-w-xl'
                        } ${
                          inlineEditMode
                            ? 'cursor-text rounded-lg p-1 outline-1 outline-dashed outline-sky-400/50 hover:bg-white/5'
                            : ''
                        }`}
                        style={{ color: theme.textMuted }}
                      >
                        {section.subheadline}
                      </p>
                    )}

                    {section.type !== 'contact' &&
                      (section.ctaLabel ||
                        section.ctaSecondaryLabel ||
                        section.motion.interaction === 'optimistic-ui' ||
                        section.motion.interaction === 'easter-egg') && (
                        <div
                          className={`mt-7 flex flex-wrap items-center gap-3 ${
                            isCentered ? 'justify-center' : 'justify-start'
                          }`}
                        >
                          {renderPrimaryButton(section)}
                          {section.ctaSecondaryLabel && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onActionFeedback?.(`"${section.ctaSecondaryLabel}" 보조 버튼 클릭됨`);
                              }}
                              className={`cursor-pointer border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/10 ${
                                theme.borderRadius === 'sharp' ? 'rounded-md' : 'rounded-full'
                              }`}
                            >
                              {section.ctaSecondaryLabel}
                            </button>
                          )}
                        </div>
                      )}

                    {isHero && section.items.length > 0 && (
                      <div
                        className={`mt-8 flex flex-wrap gap-3 ${
                          isCentered ? 'justify-center' : 'justify-start'
                        }`}
                      >
                        {section.items.map((badge) => (
                          <div
                            key={badge.id}
                            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs backdrop-blur-md"
                          >
                            {badge.tag && (
                              <span
                                className="font-mono-code text-[10px] font-bold"
                                style={{ color: theme.secondaryAccent }}
                              >
                                {badge.tag}
                              </span>
                            )}
                            <span className="font-medium text-white">{badge.title}</span>
                            {badge.description && (
                              <span className="text-slate-400">· {badge.description}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );

                // Phase 3 Rich Functional Sections
                if (section.type === 'pricing') {
                  return (
                    <div className="relative z-10 mx-auto max-w-6xl">
                      {textColumn}
                      <PricingSectionBlock
                        section={section}
                        theme={theme}
                        reducedMotion={reducedMotion}
                        isCompactViewport={isCompactViewport}
                        onActionFeedback={onActionFeedback}
                      />
                    </div>
                  );
                }

                if (section.type === 'faq') {
                  return (
                    <div className="relative z-10 mx-auto max-w-6xl">
                      {textColumn}
                      <FaqAccordionBlock
                        section={section}
                        theme={theme}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  );
                }

                if (section.type === 'contact') {
                  return (
                    <div className="relative z-10 mx-auto max-w-6xl">
                      {textColumn}
                      <ContactBookingBlock
                        section={section}
                        theme={theme}
                        reducedMotion={reducedMotion}
                        onActionFeedback={onActionFeedback}
                      />
                    </div>
                  );
                }

                const cardsBlock =
                  section.items.length > 0 && !isHero ? (
                    <StaggeredScroll
                      stagger={Number(section.motion.customProps.stagger ?? 0.09)}
                      distance={Number(section.motion.customProps.distance ?? 28)}
                      duration={section.motion.duration}
                      delay={section.motion.delay}
                      reducedMotion={reducedMotion}
                      replayKey={replayKey}
                      className={`mt-10 grid gap-5 ${
                        isCompactViewport
                          ? 'grid-cols-1'
                          : section.items.length === 2
                            ? 'grid-cols-1 md:grid-cols-2'
                            : 'grid-cols-1 md:grid-cols-3'
                      }`}
                    >
                      {section.items.map((item) => {
                        const itemMedia = item.assetId ? assetDataMap[item.assetId] : undefined;
                        const cardSurface = (
                          <div
                            className={`h-full border border-white/12 p-6 text-left transition-colors hover:border-white/25 ${radiusClass} ${
                              theme.glassmorphism ? 'backdrop-blur-xl' : ''
                            }`}
                            style={{
                              background: theme.glassmorphism
                                ? `linear-gradient(155deg, ${theme.surface}cc, ${theme.background}e6)`
                                : theme.surface,
                            }}
                          >
                            {itemMedia && (
                              <div className="mb-4 h-36 overflow-hidden rounded-xl border border-white/10">
                                <img
                                  src={itemMedia}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              {item.tag && (
                                <span
                                  className="font-mono-code rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-widest uppercase"
                                  style={{ color: theme.secondaryAccent }}
                                >
                                  {item.tag}
                                </span>
                              )}
                              {item.metric && (
                                <span
                                  className="font-display text-lg font-bold"
                                  style={{ color: theme.primaryAccent }}
                                >
                                  {item.metric}
                                </span>
                              )}
                            </div>
                            <h3 className="font-display mt-3 text-lg font-semibold text-white">
                              {item.title}
                            </h3>
                            {item.description && (
                              <p
                                className="mt-2 text-sm leading-relaxed"
                                style={{ color: theme.textMuted }}
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                        );

                        if (section.motion.interaction === 'rubber-band') {
                          return (
                            <RubberBand key={item.id} reducedMotion={reducedMotion}>
                              {cardSurface}
                            </RubberBand>
                          );
                        }

                        if (section.motion.interaction === 'tilt-3d') {
                          return (
                            <TiltCard3D
                              key={item.id}
                              maxTilt={Number(section.motion.customProps.maxTilt ?? 14)}
                              scale={Number(section.motion.customProps.scale ?? 1.03)}
                              glare={Boolean(section.motion.customProps.glare ?? true)}
                              reducedMotion={reducedMotion}
                              className={radiusClass}
                              cursorLabel="3D 틸트"
                            >
                              {cardSurface}
                            </TiltCard3D>
                          );
                        }

                        return <div key={item.id}>{cardSurface}</div>;
                      })}
                    </StaggeredScroll>
                  ) : null;

                const hasShowcaseVisual =
                  section.type === 'scene3d' ||
                  Boolean(section.scene3d) ||
                  Boolean(section.assetId) ||
                  section.type === 'showcase' ||
                  section.motion.entrance === 'video-scrubbing' ||
                  section.motion.interaction === 'image-distortion' ||
                  section.motion.interaction === 'image-trail' ||
                  isSplit;

                return (
                  <div className="relative z-10 mx-auto max-w-6xl">
                    {isSplit && hasShowcaseVisual ? (
                      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
                        {section.layout === 'split-left' ? (
                          <>
                            <div>{renderMediaFrame(section.assetId, section.headline, section)}</div>
                            <div>{textColumn}</div>
                          </>
                        ) : (
                          <>
                            <div>{textColumn}</div>
                            <div>{renderMediaFrame(section.assetId, section.headline, section)}</div>
                          </>
                        )}
                      </div>
                    ) : (
                      <>
                        {textColumn}
                        {hasShowcaseVisual && (
                          <div className="mx-auto mt-10 max-w-3xl">
                            {renderMediaFrame(section.assetId, section.headline, section)}
                          </div>
                        )}
                      </>
                    )}
                    {cardsBlock}
                  </div>
                );
              })();

              const wrappedBody =
                section.motion.entrance === 'controlled-parallax' ? (
                  <ControlledParallax
                    depth={Number(section.motion.customProps.depth ?? 36)}
                    smoothing={Number(section.motion.customProps.smoothing ?? 0.14)}
                    reducedMotion={
                      reducedMotion ||
                      (isCompactViewport && compiled.responsive.reduceParallaxOnMobile)
                    }
                  >
                    {sectionBody}
                  </ControlledParallax>
                ) : (
                  sectionBody
                );

              return (
                <section
                  key={section.id}
                  onClick={() => {
                    if ((!interactiveMode || inlineEditMode) && onSelectSection) {
                      onSelectSection(section.id);
                    }
                  }}
                  className={`relative overflow-hidden border-b border-white/[0.06] transition-all ${getPaddingClass(
                    section.paddingY,
                    isCompactViewport
                  )} ${
                    !interactiveMode || inlineEditMode
                      ? 'cursor-pointer hover:ring-1 hover:ring-violet-400/50'
                      : ''
                  } ${
                    isSelected && (!interactiveMode || inlineEditMode)
                      ? 'ring-2 ring-violet-500 ring-inset'
                      : ''
                  }`}
                  style={{
                    backgroundColor: section.surfaceTint ?? 'transparent',
                  }}
                >
                  {section.motion.backgroundEffect === 'liquid-background' && (
                    <LiquidBackground
                      primaryColor={theme.primaryAccent}
                      secondaryColor={theme.secondaryAccent}
                      deepColor={theme.deepAccent}
                      speed={Number(section.motion.customProps.speed ?? 1.0)}
                      distortion={Number(section.motion.customProps.distortion ?? 0.55)}
                      reducedMotion={reducedMotion}
                    />
                  )}
                  {section.motion.backgroundEffect === 'morphing-shapes' && (
                    <MorphingShapes
                      primaryColor={theme.primaryAccent}
                      secondaryColor={theme.secondaryAccent}
                      speed={Number(section.motion.customProps.speed ?? 8)}
                      opacity={Number(section.motion.customProps.opacity ?? 0.45)}
                      reducedMotion={reducedMotion}
                    />
                  )}

                  {(!interactiveMode || inlineEditMode) && isSelected && (
                    <div className="absolute top-3 left-3 z-30 flex items-center gap-2 rounded-full border border-violet-400/50 bg-violet-600/85 px-3 py-1 text-[10px] font-semibold tracking-wider text-white shadow-lg backdrop-blur-md">
                      <span>{inlineEditMode ? `직접 편집 중: ${section.name}` : `선택됨: ${section.name}`}</span>
                    </div>
                  )}

                  {wrappedBody}
                </section>
              );
            })}
        </div>
      </PageTransition>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-slate-400">
        <span className="font-display font-semibold text-slate-200">{compiled.meta.title}</span>
        <span className="mx-2 opacity-40">•</span>
        <span>MOTION AI STUDIO로 제작됨</span>
      </footer>
    </div>
  );
};
