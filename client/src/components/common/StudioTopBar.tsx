import React, { useState } from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Plus,
  Wand2,
  SlidersHorizontal,
  Wifi,
  WifiOff,
  Accessibility,
  RefreshCw,
  Database,
  Box,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import type { StudioView } from '../../types/project';
import { StorageSettingsModal } from './StorageSettingsModal';

export const StudioTopBar: React.FC = () => {
  const view = useStudioStore((s) => s.view);
  const setView = useStudioStore((s) => s.setView);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const openProject = useStudioStore((s) => s.openProject);
  const apiStatus = useStudioStore((s) => s.apiStatus);
  const supabaseConfig = useStudioStore((s) => s.supabaseConfig);
  const refreshApiStatus = useStudioStore((s) => s.refreshApiStatus);
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const toggleReducedMotionOverride = useStudioStore((s) => s.toggleReducedMotionOverride);
  const [showStorageModal, setShowStorageModal] = useState(false);

  const navItems: { id: StudioView; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: '대시보드', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
    { id: 'new-project', label: 'AI 생성', icon: <Plus className="h-3.5 w-3.5" /> },
    { id: 'editor', label: '편집기', icon: <SlidersHorizontal className="h-3.5 w-3.5" /> },
    { id: 'studio-3d', label: '3D·Codex', icon: <Box className="h-3.5 w-3.5" /> },
    { id: 'motion-library', label: '모션 22종', icon: <Wand2 className="h-3.5 w-3.5" /> },
  ];

  const handleNav = (id: StudioView) => {
    if (id === 'editor' && activeProjectId) {
      void openProject(activeProjectId);
      return;
    }
    setView(id);
  };

  return (
    <>
      <header className="glass-panel sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 px-4 lg:px-6">
        {/* 브랜드 로고 */}
        <button
          type="button"
          onClick={() => setView('dashboard')}
          className="flex cursor-pointer items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-sky-400 shadow-lg shadow-violet-500/30">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div className="leading-none">
            <div className="font-display text-sm font-bold tracking-[0.1em] text-white">
              MOTION AI STUDIO
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-sky-300/85">
              AI 인터랙티브 웹 제작 플랫폼
            </div>
          </div>
        </button>

        {/* 중앙 메인 메뉴 */}
        <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                title={item.label}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-all md:px-3.5 ${
                  active
                    ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white shadow-md shadow-violet-500/30'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 우측 상태 컨트롤 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setShowStorageModal(true)}
            title="로컬 저장소 / Supabase 클라우드 연동 설정"
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              supabaseConfig.enabled
                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-violet-400/50 hover:text-white'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">
              {supabaseConfig.enabled ? 'Supabase 연동' : '로컬 저장소'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleReducedMotionOverride}
            title="모션 줄이기(접근성) 모드 미리보기 전환"
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              reducedMotionOverride
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <Accessibility className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {reducedMotionOverride ? '모션 줄이기 켜짐' : '전체 모션'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void refreshApiStatus()}
            title={`${apiStatus.message} (클릭해 연결 상태 재확인)`}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              apiStatus.mode === 'live'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-sky-400/35 bg-sky-500/10 text-sky-200 hover:border-sky-400/60'
            }`}
          >
            {apiStatus.mode === 'live' ? (
              <Wifi className="h-3 w-3 text-emerald-400" />
            ) : (
              <WifiOff className="h-3 w-3 text-sky-400" />
            )}
            <span className="text-[11px]">
              {apiStatus.mode === 'live' ? 'Gemini 연결됨' : '데모 모드'}
            </span>
            <RefreshCw className="h-2.5 w-2.5 opacity-60" />
          </button>
        </div>
      </header>

      {showStorageModal && <StorageSettingsModal onClose={() => setShowStorageModal(false)} />}
    </>
  );
};
