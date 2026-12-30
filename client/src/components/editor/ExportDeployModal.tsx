import React, { useState } from 'react';
import { X, Download, FileCode2, Rocket, Copy, CheckCircle2 } from 'lucide-react';
import type { ProjectRecord } from '../../types/project';
import { exportDesignToHtml } from '../../compiler/htmlExporter';
import { buildReactViteProjectZip } from '../../compiler/reactProjectExporter';

interface ExportDeployModalProps {
  project: ProjectRecord;
  assetDataMap: Record<string, string>;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const ExportDeployModal: React.FC<ExportDeployModalProps> = ({
  project,
  assetDataMap,
  onClose,
  onNotify,
}) => {
  const [tab, setTab] = useState<'html' | 'react' | 'deploy'>('react');
  const [copied, setCopied] = useState(false);

  const safeSlug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9가-힣]+/g, '-')
      .replace(/^-|-$/g, '') || 'motion-site';

  const deployCommands = `# 1. 다운로드한 React + Vite ZIP 압축 해제 후 폴더 이동
cd ${safeSlug}

# 2. 로컬 실행 확인
npm install && npm run dev

# 3. Google Cloud Run 원클릭 배포 (Dockerfile 자동 포함됨)
gcloud run deploy ${safeSlug.replace(/[^a-z0-9-]/g, '') || 'motion-site'} \\
  --source . \\
  --region asia-northeast3 \\
  --allow-unauthenticated`;

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadHtml = () => {
    const html = exportDesignToHtml(project.design, assetDataMap);
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${safeSlug}.html`);
    onNotify(`"${safeSlug}.html" 단일 웹사이트 파일을 다운로드했습니다.`);
  };

  const handleDownloadReactZip = () => {
    const zipBlob = buildReactViteProjectZip(project);
    downloadBlob(zipBlob, `${safeSlug}-react-vite.zip`);
    onNotify(`"${safeSlug}-react-vite.zip" 전체 React + Vite + Dockerfile 소스를 다운로드했습니다!`);
  };

  const handleCopyDeploy = async () => {
    try {
      await navigator.clipboard.writeText(deployCommands);
      setCopied(true);
      onNotify('Cloud Run 배포 명령어를 클립보드에 복사했습니다.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('복사에 실패했습니다.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="glass-panel flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-sm font-bold text-white">
              웹사이트 코드 내보내기 · 프로덕션 배포 패키지
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 border-b border-white/10 p-1.5 text-xs">
          {[
            { id: 'react', label: 'React + Vite 전체 ZIP', icon: <FileCode2 className="h-3.5 w-3.5" /> },
            { id: 'html', label: '단일 HTML 파일', icon: <Download className="h-3.5 w-3.5" /> },
            { id: 'deploy', label: 'GitHub · Cloud Run 배포', icon: <Rocket className="h-3.5 w-3.5" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as 'html' | 'react' | 'deploy')}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 font-medium transition-colors ${
                tab === item.id
                  ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="space-y-4 p-5 text-xs">
          {tab === 'react' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 leading-relaxed text-violet-100">
                <div className="font-bold text-white">실제 실행·배포 가능한 React + TypeScript + Vite 프로젝트 ZIP</div>
                <p className="mt-1 text-[11px] text-slate-200">
                  단순 미리보기가 아닌 실제 개발용 소스 코드 전체를 내려받아 Codex CLI나 VS Code에서 바로 수정하고 Cloud Run에 배포할 수 있습니다.
                </p>
                <ul className="mt-3 space-y-1 text-[11px] text-sky-200">
                  <li>✓ `package.json`, `vite.config.ts`, `tsconfig.json`, `src/App.tsx`, `src/design.json`</li>
                  <li>✓ 멀티페이지 네비게이션, 요금제 토글, FAQ, 문의 폼 코드 포함</li>
                  <li>✓ Google Cloud Run 즉시 배포용 `Dockerfile` + `CODEX_HANDOFF.md` 포함</li>
                  {project.blenderScript && <li>✓ 생성된 Blender 3D 스크립트 `blender/scene_builder.py` 포함</li>}
                </ul>
              </div>
              <button
                type="button"
                onClick={handleDownloadReactZip}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 py-3 text-sm font-bold text-white shadow-xl hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                <span>React + Vite 전체 소스 ZIP 다운로드</span>
              </button>
            </div>
          )}

          {tab === 'html' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-black/35 p-4 text-slate-300">
                <div className="font-bold text-white">설치 없이 브라우저에서 바로 열리는 단일 HTML</div>
                <p className="mt-1 text-[11px] leading-relaxed">
                  업로드된 이미지와 기본 인터랙션 스크립트가 모두 하나의 `.html` 파일 안에 포함되어, 더블 클릭만으로 즉시 확인하거나 정적 호스팅에 올릴 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-slate-950 hover:bg-slate-100"
              >
                <Download className="h-4 w-4" />
                <span>단일 HTML 파일 다운로드 (.html)</span>
              </button>
            </div>
          )}

          {tab === 'deploy' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sky-300">Google Cloud Run 배포 명령어</span>
                <button
                  type="button"
                  onClick={() => void handleCopyDeploy()}
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white hover:bg-white/10"
                >
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? '복사됨!' : '명령어 복사'}</span>
                </button>
              </div>
              <pre className="font-mono-code overflow-x-auto rounded-xl border border-white/10 bg-[#05070e] p-3.5 text-[11px] leading-relaxed text-sky-100">
                {deployCommands}
              </pre>
              <button
                type="button"
                onClick={handleDownloadReactZip}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/15 py-2.5 text-xs font-semibold text-violet-100 hover:bg-violet-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span>배포용 Dockerfile 포함 ZIP 먼저 내려받기</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
