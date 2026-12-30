import React, { useEffect, useRef, useState } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  MousePointerClick,
  Sparkles,
  RotateCcw,
  Code2,
  Save,
  Crosshair,
  CheckCircle2,
  Undo2,
  Redo2,
  Wand2,
  Loader2,
  Send,
  Pencil,
  Maximize2,
  X,
  Rocket,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { useReducedMotionPref } from '../../motion/hooks/useReducedMotionPref';
import { useLenisScroll } from '../../motion/hooks/useLenisScroll';
import { CursorContext } from '../../motion/components';
import { SiteRenderer } from '../../compiler/SiteRenderer';
import { DesignJsonModal } from './DesignJsonModal';
import { ExportDeployModal } from './ExportDeployModal';

const QUICK_AI_COMMANDS = [
  { label: '✨ 고급 골드 럭셔리로 변신', prompt: '전체적으로 더 고급스러운 골드·블랙 럭셔리 톤으로 바꾸고 문구도 품격 있게 다듬어 줘' },
  { label: '🚀 모션 더 역동적으로', prompt: '전체 섹션의 모션과 인터랙션을 더 역동적이고 시네마틱하게 업그레이드해 줘' },
  { label: '🧘 차분하고 깔끔하게', prompt: '비즈니스 신뢰감이 느껴지도록 차분하고 미니멀한 컬러와 절제된 모션으로 정리해 줘' },
  { label: '💬 고객 후기 섹션 자동 추가', prompt: '신뢰도를 높이는 고객 후기 및 평점 섹션을 자연스럽게 추가해 줘' },
  { label: '💳 요금제 섹션 자동 추가', prompt: '스타터·프로·엔터프라이즈 3단 요금제 안내 섹션을 자동으로 추가해 줘' },
];

export const LivePreviewStage: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const activePageId = useStudioStore((s) => s.activePageId);
  const selectedSectionId = useStudioStore((s) => s.selectedSectionId);
  const assetDataMap = useStudioStore((s) => s.assetDataMap);
  const viewport = useStudioStore((s) => s.viewport);
  const interactiveMode = useStudioStore((s) => s.interactiveMode);
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const replayKey = useStudioStore((s) => s.replayKey);
  const lastSavedAt = useStudioStore((s) => s.lastSavedAt);
  const undoStack = useStudioStore((s) => s.undoStack);
  const redoStack = useStudioStore((s) => s.redoStack);
  const isRevising = useStudioStore((s) => s.isRevising);

  const setViewport = useStudioStore((s) => s.setViewport);
  const setInteractiveMode = useStudioStore((s) => s.setInteractiveMode);
  const triggerReplay = useStudioStore((s) => s.triggerReplay);
  const selectPage = useStudioStore((s) => s.selectPage);
  const selectSection = useStudioStore((s) => s.selectSection);
  const updateSection = useStudioStore((s) => s.updateSection);
  const renameActiveProject = useStudioStore((s) => s.renameActiveProject);
  const saveActiveProjectNow = useStudioStore((s) => s.saveActiveProjectNow);
  const toggleGlobalCursor = useStudioStore((s) => s.toggleGlobalCursor);
  const applyCompiledDesign = useStudioStore((s) => s.applyCompiledDesign);
  const reviseActiveDesignWithAi = useStudioStore((s) => s.reviseActiveDesignWithAi);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const pushToast = useStudioStore((s) => s.pushToast);

  const reducedMotion = useReducedMotionPref(reducedMotionOverride);
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const stageOverlayRef = useRef<HTMLDivElement | null>(null);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [inlineEditMode, setInlineEditMode] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const activeProject = projects.find((p) => p.id === activeProjectId);

  useLenisScroll(
    scrollWrapRef,
    Boolean(activeProject?.design.globalMotion.smoothScroll),
    reducedMotion
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreen) {
        setFullscreen(false);
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) void redo();
        else void undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        void redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, fullscreen]);

  if (!activeProject) return null;

  const handleAiReviseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isRevising) return;
    const text = aiPrompt.trim();
    setAiPrompt('');
    await reviseActiveDesignWithAi(text);
  };

  const widthClass =
    viewport === 'mobile'
      ? 'w-[390px] max-w-full'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full'
        : 'w-full';

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-[#05060b]">
      {/* 편집기 상단 툴바 */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={activeProject.name}
            onChange={(e) => void renameActiveProject(e.target.value)}
            aria-label="프로젝트 이름"
            className="font-display w-36 rounded-lg border border-transparent bg-transparent px-2 py-1 text-xs font-bold text-white transition-colors hover:border-white/15 focus:border-violet-400 focus:bg-black/40 focus:outline-none sm:w-44"
          />

          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={() => void undo()}
              title={`실행 취소 (Ctrl+Z) · ${undoStack.length}단계`}
              aria-label="실행 취소"
              className="cursor-pointer rounded-md p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={() => void redo()}
              title={`다시 실행 (Ctrl+Y) · ${redoStack.length}단계`}
              aria-label="다시 실행"
              className="cursor-pointer rounded-md p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {lastSavedAt && (
            <span className="hidden items-center gap-1 text-[10px] text-emerald-400/90 2xl:inline-flex">
              <CheckCircle2 className="h-3 w-3" />
              저장됨
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5">
            {(
              [
                { id: 'desktop', icon: <Monitor className="h-3.5 w-3.5" />, label: '데스크톱 보기' },
                { id: 'tablet', icon: <Tablet className="h-3.5 w-3.5" />, label: '태블릿 보기' },
                { id: 'mobile', icon: <Smartphone className="h-3.5 w-3.5" />, label: '모바일 보기' },
              ] as const
            ).map((vp) => (
              <button
                key={vp.id}
                type="button"
                title={vp.label}
                onClick={() => setViewport(vp.id)}
                className={`cursor-pointer rounded-md p-1.5 transition-colors ${
                  viewport === vp.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {vp.icon}
              </button>
            ))}
          </div>

          {/* 3모드: 체험 모드 / 직접 편집(클릭 수정) / 섹션 선택 */}
          <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setInteractiveMode(true);
                setInlineEditMode(false);
              }}
              className={`flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
                interactiveMode && !inlineEditMode
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>체험</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInteractiveMode(true);
                setInlineEditMode(true);
              }}
              title="캔버스 위 글자를 직접 클릭해서 바로 수정합니다"
              className={`flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
                inlineEditMode
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Pencil className="h-3 w-3" />
              <span>직접 편집</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInteractiveMode(false);
                setInlineEditMode(false);
              }}
              className={`flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
                !interactiveMode && !inlineEditMode
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MousePointerClick className="h-3 w-3" />
              <span>선택</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void toggleGlobalCursor()}
            title="컨텍스트 커서 켜기/끄기"
            className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition-colors ${
              activeProject.design.globalMotion.cursorContext
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                : 'border-white/10 bg-black/35 text-slate-400 hover:text-white'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={triggerReplay}
            title="전체 모션 다시 재생"
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-black/35 px-2 py-1 text-[11px] text-slate-200 hover:border-violet-400/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setFullscreen(true)}
            title="전체화면 라이브 웹사이트 미리보기"
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-black/35 px-2 py-1 text-[11px] text-slate-200 hover:border-sky-400/50 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">전체화면</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowJsonModal(true)}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-[11px] font-medium text-sky-200 hover:border-sky-400/50"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">JSON</span>
          </button>
          <button
            type="button"
            onClick={() => void saveActiveProjectNow()}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.06] px-2 py-1.5 text-[11px] font-medium text-white hover:bg-white/15"
          >
            <Save className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">저장</span>
          </button>
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-violet-600 to-sky-500 px-3 py-1.5 text-[11px] font-semibold text-white hover:brightness-110"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>내보내기 · 배포</span>
          </button>
        </div>
      </div>

      {/* AI 자동 수정 바 */}
      <div className="border-b border-violet-500/20 bg-gradient-to-r from-[#0e0c1e] via-[#0c1224] to-[#0e0c1e] px-3 py-2">
        <form onSubmit={(e) => void handleAiReviseSubmit(e)} className="flex items-center gap-2">
          <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-violet-500/20 px-2.5 py-1 text-[11px] font-bold text-violet-200">
            <Wand2 className="h-3.5 w-3.5 text-sky-300" />
            <span className="hidden sm:inline">AI 자동 수정</span>
          </div>
          <input
            type="text"
            value={aiPrompt}
            disabled={isRevising}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="직접 만지지 말고 AI에게 말로 지시하세요 (예: 골드 럭셔리 분위기로 바꾸고 고객 후기 추가해 줘)"
            className="min-w-0 flex-1 rounded-lg border border-white/12 bg-black/45 px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-violet-400 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isRevising || !aiPrompt.trim()}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isRevising ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>수정 중...</span>
              </>
            ) : (
              <>
                <Send className="h-3 w-3" />
                <span>자동 적용</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-1.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {QUICK_AI_COMMANDS.map((cmd) => (
            <button
              key={cmd.label}
              type="button"
              disabled={isRevising}
              onClick={() => void reviseActiveDesignWithAi(cmd.prompt)}
              className="shrink-0 cursor-pointer rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-slate-200 transition-colors hover:border-violet-400/60 hover:bg-violet-500/20 disabled:opacity-40"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>

      {/* 중앙 실시간 프리뷰 캔버스 */}
      <div className="studio-grid-bg relative flex flex-1 justify-center overflow-hidden p-3 sm:p-4">
        <div
          ref={stageOverlayRef}
          className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl transition-all duration-300 ${widthClass}`}
        >
          <CursorContext
            containerRef={stageOverlayRef}
            enabled={
              interactiveMode &&
              !inlineEditMode &&
              activeProject.design.globalMotion.cursorContext &&
              viewport === 'desktop'
            }
            accentColor={activeProject.design.theme.secondaryAccent}
            reducedMotion={reducedMotion}
          />

          <div ref={scrollWrapRef} className="h-full w-full overflow-y-auto">
            <div>
              <SiteRenderer
                design={activeProject.design}
                activePageId={activePageId ?? undefined}
                assetDataMap={assetDataMap}
                selectedSectionId={selectedSectionId}
                interactiveMode={interactiveMode}
                inlineEditMode={inlineEditMode}
                reducedMotion={reducedMotion}
                replayKey={replayKey}
                isCompactViewport={viewport === 'mobile'}
                onSelectPage={(pgId) => selectPage(pgId)}
                onSelectSection={(secId) => selectSection(secId)}
                onInlineUpdateSection={(secId, patch) => {
                  void updateSection(secId, (s) => ({ ...s, ...patch }));
                  pushToast('success', '캔버스에서 텍스트를 직접 수정했습니다.');
                }}
                onActionFeedback={(msg) => pushToast('info', msg)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 전체화면 라이브 프리뷰 오버레이 */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#05060b]">
          <div className="glass-panel flex h-12 items-center justify-between border-b border-white/10 px-4">
            <div className="flex items-center gap-2 text-xs text-slate-200">
              <Sparkles className="h-4 w-4 text-sky-400" />
              <strong className="text-white">{activeProject.name}</strong>
              <span className="text-slate-400">· 전체화면 라이브 미리보기 (ESC로 닫기)</span>
            </div>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" />
              <span>편집기로 돌아가기</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <SiteRenderer
              design={activeProject.design}
              activePageId={activePageId ?? undefined}
              assetDataMap={assetDataMap}
              interactiveMode
              inlineEditMode={false}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
              onSelectPage={(pgId) => selectPage(pgId)}
              onActionFeedback={(msg) => pushToast('info', msg)}
            />
          </div>
        </div>
      )}

      {showJsonModal && (
        <DesignJsonModal
          design={activeProject.design}
          onClose={() => setShowJsonModal(false)}
          onApply={async (rawJson) => {
            await applyCompiledDesign(rawJson);
          }}
        />
      )}

      {showExportModal && (
        <ExportDeployModal
          project={activeProject}
          assetDataMap={assetDataMap}
          onClose={() => setShowExportModal(false)}
          onNotify={(msg) => pushToast('success', msg)}
        />
      )}
    </div>
  );
};
