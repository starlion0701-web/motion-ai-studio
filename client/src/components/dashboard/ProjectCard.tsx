import React from 'react';
import { FolderOpen, Copy, Trash2, Layers, Image as ImageIcon, Clock } from 'lucide-react';
import type { ProjectRecord } from '../../types/project';

interface ProjectCardProps {
  project: ProjectRecord;
  isActive: boolean;
  onOpen: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

const STYLE_LABELS: Record<string, string> = {
  'dark-futuristic': '다크 퓨처리스틱',
  'cyber-luxury': '사이버 럭셔리',
  'spatial-minimal': '공간 미니멀',
  'neon-editorial': '네온 에디토리얼',
};

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return '방금 전';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}분 전`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}시간 전`;
  return new Date(iso).toLocaleDateString('ko-KR');
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isActive,
  onOpen,
  onDuplicate,
  onDelete,
}) => {
  const { theme } = project.design;
  const sectionCount = project.design.pages.reduce((sum, p) => sum + p.sections.length, 0);

  return (
    <article
      className={`glass-card neon-border-hover group flex flex-col justify-between overflow-hidden rounded-2xl transition-all ${
        isActive ? 'ring-1 ring-violet-500/60' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(project.id)}
        className="relative h-32 w-full cursor-pointer overflow-hidden border-b border-white/10 p-4 text-left"
        style={{
          background: `radial-gradient(circle at 18% 25%, ${theme.primaryAccent}50, transparent 58%),
                       radial-gradient(circle at 82% 75%, ${theme.secondaryAccent}40, transparent 56%),
                       ${theme.background}`,
        }}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-md">
            {STYLE_LABELS[project.concept.stylePreset] ?? project.concept.stylePreset}
          </span>
          <div className="flex items-center gap-1">
            <span
              className="h-3 w-3 rounded-full border border-white/30"
              style={{ backgroundColor: theme.primaryAccent }}
            />
            <span
              className="h-3 w-3 rounded-full border border-white/30"
              style={{ backgroundColor: theme.secondaryAccent }}
            />
          </div>
        </div>
        <div className="mt-5">
          <p className="font-display line-clamp-1 text-base font-bold text-white">
            {project.design.pages[0]?.sections[0]?.headline || project.name}
          </p>
          <p className="mt-1 line-clamp-1 text-[11px] text-slate-300/80">
            {project.design.meta.tagline}
          </p>
        </div>
      </button>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display line-clamp-1 text-sm font-semibold text-white">
              {project.name}
            </h3>
            {isActive && (
              <span className="shrink-0 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300">
                작업 중
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-slate-400">{project.description}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1" title="섹션 수">
              <Layers className="h-3 w-3 text-violet-400" />
              {sectionCount}
            </span>
            <span className="flex items-center gap-1" title="업로드 파일 수">
              <ImageIcon className="h-3 w-3 text-sky-400" />
              {project.assets.length}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-slate-500" />
              {formatRelativeTime(project.updatedAt)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onOpen(project.id)}
              title="편집기에서 열기"
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-violet-600/85 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-violet-500"
            >
              <FolderOpen className="h-3 w-3" />
              열기
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(project.id)}
              title="프로젝트 복제"
              className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project.id)}
              title="프로젝트 삭제"
              className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
