import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, ChevronDown, ChevronUp, Film } from 'lucide-react';
import { MOTION_REGISTRY } from '../../motion/registry';
import { useStudioStore } from '../../store/useStudioStore';

const TOTAL_TIMELINE_SEC = 3.0;

export const TimelineDock: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const activePageId = useStudioStore((s) => s.activePageId);
  const selectedSectionId = useStudioStore((s) => s.selectedSectionId);
  const selectSection = useStudioStore((s) => s.selectSection);
  const updateSectionMotion = useStudioStore((s) => s.updateSectionMotion);
  const triggerReplay = useStudioStore((s) => s.triggerReplay);

  const [collapsed, setCollapsed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPlayhead((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_TIMELINE_SEC) {
          setPlaying(false);
          return TOTAL_TIMELINE_SEC;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  if (!activeProject) return null;
  const activePage =
    activeProject.design.pages.find((p) => p.id === activePageId) ??
    activeProject.design.pages[0];
  const sections = activePage?.sections ?? [];

  const handleTogglePlay = () => {
    if (!playing) {
      if (playhead >= TOTAL_TIMELINE_SEC - 0.05) {
        setPlayhead(0);
      }
      triggerReplay();
      setPlaying(true);
    } else {
      setPlaying(false);
    }
  };

  const handleReset = () => {
    setPlaying(false);
    setPlayhead(0);
    triggerReplay();
  };

  return (
    <div className="glass-panel shrink-0 border-t border-white/10">
      <div className="flex h-10 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-300">
            <Film className="h-3.5 w-3.5" />
            <span>애니메이션 타임라인</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="flex cursor-pointer items-center gap-1 rounded-md bg-violet-600/85 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-violet-500"
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{playing ? '일시정지' : '시퀀스 재생'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="타임라인 초기화 및 다시 재생"
              className="cursor-pointer rounded-md border border-white/10 bg-white/[0.04] p-1 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
          <span className="font-mono-code text-[11px] text-sky-300">
            {playhead.toFixed(2)}초 / {TOTAL_TIMELINE_SEC.toFixed(1)}초
          </span>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={TOTAL_TIMELINE_SEC}
            step={0.02}
            value={playhead}
            onChange={(e) => {
              setPlaying(false);
              setPlayhead(Number(e.target.value));
            }}
            aria-label="타임라인 플레이헤드 탐색"
            className="hidden w-40 accent-sky-400 sm:block"
          />
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white"
          >
            {collapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>펼치기</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>접기</span>
              </>
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="relative max-h-36 overflow-y-auto px-4 py-2">
          <div className="mb-1.5 flex items-center text-[10px] text-slate-500">
            <div className="w-44 shrink-0 font-medium">섹션 트랙</div>
            <div className="relative flex flex-1 justify-between font-mono-code">
              <span>0.0초</span>
              <span>0.75초</span>
              <span>1.5초</span>
              <span>2.25초</span>
              <span>3.0초</span>
            </div>
          </div>

          <div className="space-y-1.5">
            {sections.map((sec) => {
              const leftPct = Math.min(92, (sec.motion.delay / TOTAL_TIMELINE_SEC) * 100);
              const widthPct = Math.max(
                8,
                Math.min(100 - leftPct, (sec.motion.duration / TOTAL_TIMELINE_SEC) * 100)
              );
              const isPlayingNow =
                playing &&
                playhead >= sec.motion.delay &&
                playhead <= sec.motion.delay + sec.motion.duration;
              const isSelected = sec.id === selectedSectionId;
              const motionKo = MOTION_REGISTRY[sec.motion.entrance]?.koreanLabel ?? sec.motion.entrance;

              return (
                <div
                  key={sec.id}
                  onClick={() => selectSection(sec.id)}
                  className={`flex cursor-pointer items-center rounded-lg px-2 py-1 transition-colors ${
                    isSelected ? 'bg-violet-500/15' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex w-44 shrink-0 items-center justify-between pr-3">
                    <span className="truncate text-[11px] font-medium text-slate-200">
                      {sec.name}
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        title="시작 지연 -0.1초"
                        onClick={() =>
                          void updateSectionMotion(sec.id, {
                            delay: Math.max(0, Number((sec.motion.delay - 0.1).toFixed(2))),
                          })
                        }
                        className="cursor-pointer rounded bg-white/10 px-1 text-[10px] text-slate-300 hover:bg-white/20"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        title="시작 지연 +0.1초"
                        onClick={() =>
                          void updateSectionMotion(sec.id, {
                            delay: Math.min(2.0, Number((sec.motion.delay + 0.1).toFixed(2))),
                          })
                        }
                        className="cursor-pointer rounded bg-white/10 px-1 text-[10px] text-slate-300 hover:bg-white/20"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="relative h-5 flex-1 overflow-hidden rounded bg-black/50">
                    <div
                      className={`absolute top-0.5 bottom-0.5 flex items-center overflow-hidden rounded px-2 text-[10px] font-semibold text-white transition-all ${
                        isPlayingNow
                          ? 'bg-gradient-to-r from-sky-400 to-violet-500 shadow-[0_0_12px_#38bdf8]'
                          : isSelected
                            ? 'bg-gradient-to-r from-violet-600 to-sky-500'
                            : 'bg-violet-600/60'
                      }`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    >
                      <span className="truncate">
                        {motionKo} ({sec.motion.delay.toFixed(1)}초 →{' '}
                        {(sec.motion.delay + sec.motion.duration).toFixed(1)}초)
                      </span>
                    </div>

                    <div
                      className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-sky-300 shadow-[0_0_8px_#38bdf8]"
                      style={{ left: `${(playhead / TOTAL_TIMELINE_SEC) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
