import React, { useState } from 'react';
import { Plus, Sparkles, Layers, Monitor, SlidersHorizontal } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { LeftSidebar } from './LeftSidebar';
import { LivePreviewStage } from './LivePreviewStage';
import { RightInspector } from './RightInspector';
import { TimelineDock } from './TimelineDock';

export const EditorWorkspace: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const setView = useStudioStore((s) => s.setView);
  const openProject = useStudioStore((s) => s.openProject);
  const [mobilePane, setMobilePane] = useState<'canvas' | 'left' | 'right'>('canvas');

  const activeProject = projects.find((p) => p.id === activeProjectId);

  if (!activeProject) {
    return (
      <div className="aurora-glow flex h-[calc(100vh-3.5rem)] flex-col items-center justify-center p-6 text-center">
        <div className="glass-panel max-w-md rounded-2xl p-8">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-violet-400" />
          <h2 className="font-display text-xl font-bold text-white">열려 있는 프로젝트가 없습니다</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            새 프로젝트를 생성하거나 기존 프로젝트를 선택해 비주얼 편집기를 시작해 보세요.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('new-project')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>새 프로젝트 생성</span>
            </button>
            {projects[0] && (
              <button
                type="button"
                onClick={() => void openProject(projects[0].id)}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
              >
                최근 프로젝트 열기
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden">
      {/* 모바일/태블릿 패널 전환 탭 */}
      <div className="grid grid-cols-3 border-b border-white/10 bg-[#0b0e18] p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('left')}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium ${
            mobilePane === 'left' ? 'bg-violet-600 text-white' : 'text-slate-400'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>섹션 · 파일</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('canvas')}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium ${
            mobilePane === 'canvas' ? 'bg-violet-600 text-white' : 'text-slate-400'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" />
          <span>실시간 미리보기</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('right')}
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium ${
            mobilePane === 'right' ? 'bg-violet-600 text-white' : 'text-slate-400'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>디자인 · 모션</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className={`${mobilePane === 'left' ? 'flex w-full' : 'hidden'} lg:flex lg:w-auto`}>
          <LeftSidebar />
        </div>
        <div
          className={`${
            mobilePane === 'canvas' ? 'flex min-w-0 flex-1' : 'hidden'
          } lg:flex lg:min-w-0 lg:flex-1`}
        >
          <LivePreviewStage />
        </div>
        <div className={`${mobilePane === 'right' ? 'flex w-full' : 'hidden'} lg:flex lg:w-auto`}>
          <RightInspector />
        </div>
      </div>

      <TimelineDock />
    </div>
  );
};
