import React, { useState } from 'react';
import {
  Plus,
  Sparkles,
  Wand2,
  FolderKanban,
  LayoutTemplate,
  ArrowRight,
  Cpu,
  Layers,
  Zap,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { MOTION_REGISTRY_LIST } from '../../motion/registry';
import { useReducedMotionPref } from '../../motion/hooks/useReducedMotionPref';
import {
  LiquidBackground,
  MagneticButton,
  TextMaskReveal,
} from '../../motion/components';
import { ProjectCard } from './ProjectCard';
import { TemplateGallery } from './TemplateGallery';

interface DashboardViewProps {
  onQuickPromptLaunch: (prompt: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onQuickPromptLaunch }) => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const apiStatus = useStudioStore((s) => s.apiStatus);
  const supabaseConfig = useStudioStore((s) => s.supabaseConfig);
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const setView = useStudioStore((s) => s.setView);
  const openProject = useStudioStore((s) => s.openProject);
  const duplicateProject = useStudioStore((s) => s.duplicateProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);
  const createProjectFromTemplate = useStudioStore((s) => s.createProjectFromTemplate);

  const reducedMotion = useReducedMotionPref(reducedMotionOverride);
  const [quickPrompt, setQuickPrompt] = useState('');

  const implementedEffects = MOTION_REGISTRY_LIST.filter((m) => m.status === 'implemented');

  const handleQuickGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickPromptLaunch(quickPrompt.trim());
  };

  return (
    <div className="studio-grid-bg min-h-[calc(100vh-3.5rem)] pb-20">
      {/* 히어로 배너 (Three.js 리퀴드 셰이더) */}
      <section className="relative overflow-hidden border-b border-white/10 px-6 py-14 lg:py-18">
        <LiquidBackground
          primaryColor="#7c3aed"
          secondaryColor="#0ea5e9"
          deepColor="#080614"
          speed={0.85}
          distortion={0.55}
          reducedMotion={reducedMotion}
          className="opacity-70"
        />
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-black/50 px-3.5 py-1 text-[11px] font-medium text-violet-200 backdrop-blur-md">
                <Cpu className="h-3.5 w-3.5 text-sky-400" />
                <span>AI 디자인 컴파일러 v2.0 · {implementedEffects.length}종 모션 전체 라이브</span>
              </div>

              <TextMaskReveal
                as="h1"
                text="코딩 없이 AI로 완성하는 시네마틱 인터랙티브 웹사이트"
                duration={0.85}
                reducedMotion={reducedMotion}
                className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[48px] lg:leading-[1.15]"
              />

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                아이디어, 이미지, 영상, 참고 URL만 입력하면 AI가 검증된 디자인 구조를 설계하고 WebGL 3D 셰이더·스크롤 모션·마우스 인터랙션이 살아 움직이는 웹사이트를 즉시 생성합니다.
              </p>

              {/* 빠른 AI 웹사이트 생성기 입력창 */}
              <form
                onSubmit={handleQuickGenerate}
                className="glass-panel mt-7 flex flex-col gap-2.5 rounded-2xl p-2 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-2.5 px-3">
                  <Sparkles className="h-4 w-4 shrink-0 text-violet-400" />
                  <input
                    type="text"
                    value={quickPrompt}
                    onChange={(e) => setQuickPrompt(e.target.value)}
                    placeholder="예: 사이버 럭셔리 AI 오디오 브랜드 런칭 페이지, 3D 틸트 쇼케이스 포함..."
                    className="w-full bg-transparent py-2 text-sm text-white placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <MagneticButton
                  type="submit"
                  strength={0.28}
                  reducedMotion={reducedMotion}
                  className="shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-sky-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 hover:brightness-110"
                >
                  <span>AI 웹사이트 바로 만들기</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </MagneticButton>
              </form>
            </div>

            {/* 주요 액션 버튼 */}
            <div className="flex flex-wrap gap-3">
              <MagneticButton
                strength={0.3}
                reducedMotion={reducedMotion}
                onClick={() => setView('new-project')}
                className="cursor-pointer rounded-2xl bg-white px-5 py-3 text-xs font-bold text-slate-950 shadow-xl transition-transform hover:bg-slate-100"
              >
                <Plus className="h-4 w-4" />
                <span>새 프로젝트 시작</span>
              </MagneticButton>
              <button
                type="button"
                onClick={() => setView('motion-library')}
                className="glass-panel flex cursor-pointer items-center gap-2 rounded-2xl px-5 py-3 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <Wand2 className="h-4 w-4 text-sky-400" />
                <span>모션 라이브러리 체험</span>
              </button>
            </div>
          </div>

          {/* 스튜디오 현황 요약 */}
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-panel rounded-xl px-4 py-3">
              <div className="text-[11px] text-slate-400">저장된 프로젝트</div>
              <div className="font-display mt-1 text-xl font-bold text-white">{projects.length}개</div>
            </div>
            <div className="glass-panel rounded-xl px-4 py-3">
              <div className="text-[11px] text-slate-400">모션 라이브러리</div>
              <div className="font-display mt-1 text-xl font-bold text-violet-300">
                {implementedEffects.length} / {MOTION_REGISTRY_LIST.length}종 라이브
              </div>
            </div>
            <div className="glass-panel rounded-xl px-4 py-3">
              <div className="text-[11px] text-slate-400">AI 생성 엔진</div>
              <div className="font-display mt-1 text-sm font-bold text-sky-300">
                {apiStatus.mode === 'live' ? 'Gemini 실시간 연결됨' : '데모 컴파일러 활성'}
              </div>
            </div>
            <div className="glass-panel rounded-xl px-4 py-3">
              <div className="text-[11px] text-slate-400">데이터 저장소</div>
              <div className="font-display mt-1 text-sm font-bold text-emerald-300">
                {supabaseConfig.enabled ? 'Supabase 클라우드 연동' : '로컬 + IndexedDB 저장'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-6 pt-12">
        {/* 최근 프로젝트 */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-400">
                <FolderKanban className="h-3.5 w-3.5" />
                <span>최근 프로젝트</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-white">
                저장된 스튜디오 프로젝트
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setView('new-project')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-100 transition-colors hover:bg-violet-500/30"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>새 프로젝트 생성</span>
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-2xl p-12 text-center">
              <Layers className="mb-3 h-8 w-8 text-violet-400" />
              <p className="font-display text-base font-semibold text-white">
                아직 저장된 프로젝트가 없습니다
              </p>
              <p className="mt-1 text-xs text-slate-400">
                새 프로젝트를 생성하거나 아래 템플릿을 선택해 바로 편집을 시작해 보세요.
              </p>
              <button
                type="button"
                onClick={() => setView('new-project')}
                className="mt-5 cursor-pointer rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
              >
                첫 프로젝트 만들기
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((proj) => (
                <ProjectCard
                  key={proj.id}
                  project={proj}
                  isActive={proj.id === activeProjectId}
                  onOpen={(id) => void openProject(id)}
                  onDuplicate={(id) => void duplicateProject(id)}
                  onDelete={(id) => void deleteProject(id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* 템플릿 */}
        <section>
          <div className="mb-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
              <LayoutTemplate className="h-3.5 w-3.5" />
              <span>추천 템플릿</span>
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-white">
              인터랙티브 스타터 템플릿
            </h2>
          </div>
          <TemplateGallery
            reducedMotion={reducedMotion}
            onUseTemplate={(tpl) => void createProjectFromTemplate(tpl)}
          />
        </section>

        {/* 모션 라이브러리 미리보기 */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-fuchsia-400">
                <Zap className="h-3.5 w-3.5" />
                <span>모션 라이브러리 (전체 22종 구현 완료)</span>
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-white">
                실시간 인터랙션 모듈 둘러보기
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setView('motion-library')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/20"
            >
              <span>전체 플레이그라운드 열기</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {implementedEffects.slice(0, 12).map((fx) => (
              <button
                key={fx.id}
                type="button"
                onClick={() => setView('motion-library')}
                className="glass-card neon-border-hover flex cursor-pointer flex-col justify-between rounded-xl p-4 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200 uppercase">
                    {fx.engine}
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    체험 가능
                  </span>
                </div>
                <div className="mt-3">
                  <div className="font-display text-sm font-bold text-white">{fx.koreanLabel}</div>
                  <div className="mt-0.5 text-[10px] text-sky-300/80">{fx.name}</div>
                  <div className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                    {fx.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
