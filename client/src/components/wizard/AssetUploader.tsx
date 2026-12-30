import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Film, Trash2, Sparkles, Loader2, Wand2 } from 'lucide-react';
import type { AssetRole, ProjectAsset } from '../../types/project';
import { readFileAsDataUrl } from '../../data/assetStorage';
import { generateAiImageApi } from '../../services/apiClient';

export interface DraftUploadedAsset {
  asset: ProjectAsset;
  dataUrl: string;
}

interface AssetUploaderProps {
  items: DraftUploadedAsset[];
  onAdd: (entries: DraftUploadedAsset[]) => void;
  onChangeRole: (assetId: string, role: AssetRole) => void;
  onRemove: (assetId: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function createProceduralStudioAsset(index: number): DraftUploadedAsset {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  const palettes: [string, string, string][] = [
    ['#0b071a', '#8b5cf6', '#38bdf8'],
    ['#050a18', '#00e5ff', '#a855f7'],
    ['#12061c', '#f472b6', '#8b5cf6'],
  ];
  const [bg, c1, c2] = palettes[index % palettes.length];

  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const g1 = ctx.createRadialGradient(280, 200, 30, 300, 220, 420);
    g1.addColorStop(0, c1);
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const g2 = ctx.createRadialGradient(700, 400, 20, 680, 390, 380);
    g2.addColorStop(0, c2);
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    for (let r = 80; r <= 260; r += 45) {
      ctx.beginPath();
      ctx.ellipse(480, 300, r * 1.45, r * 0.62, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(`MOTION AI STUDIO // VISUAL 0${index + 1}`, 44, 540);
  }

  const dataUrl = canvas.toDataURL('image/png');
  const id = `asset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const roles: AssetRole[] = ['hero', 'feature', 'gallery'];

  return {
    dataUrl,
    asset: {
      id,
      name: `스튜디오-아트워크-0${index + 1}.png`,
      mimeType: 'image/png',
      kind: 'image',
      size: Math.round((dataUrl.length * 3) / 4),
      role: roles[index % roles.length],
      createdAt: new Date().toISOString(),
    },
  };
}

export const AssetUploader: React.FC<AssetUploaderProps> = ({
  items,
  onAdd,
  onChangeRole,
  onRemove,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerateAiHero = async () => {
    setGeneratingAi(true);
    setErrorMsg(null);
    try {
      const res = await generateAiImageApi(
        'futuristic luxury dark studio 3D glass sculpture hero visual'
      );
      if (res.ok && res.data_url) {
        onAdd([
          {
            dataUrl: res.data_url,
            asset: {
              id: `asset-ai-${Date.now().toString(36)}`,
              name: `AI-생성-비주얼-0${items.length + 1}.png`,
              mimeType: 'image/png',
              kind: 'image',
              size: Math.round((res.data_url.length * 3) / 4),
              role: items.length === 0 ? 'hero' : 'feature',
              createdAt: new Date().toISOString(),
            },
          },
        ]);
      }
    } catch {
      setErrorMsg('AI 이미지 생성 중 오류가 발생했습니다.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const processFiles = async (fileList: FileList | File[]) => {
    setErrorMsg(null);
    const files = Array.from(fileList);
    const accepted = files.filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
    );
    if (accepted.length === 0) {
      setErrorMsg('이미지(PNG, JPG, WebP, SVG) 또는 영상(MP4, WebM) 파일만 업로드할 수 있습니다.');
      return;
    }

    const built: DraftUploadedAsset[] = [];
    for (let i = 0; i < accepted.length; i++) {
      const file = accepted[i];
      if (file.size > 20 * 1024 * 1024) {
        setErrorMsg(`"${file.name}" 파일이 20MB 제한을 초과하여 제외되었습니다.`);
        continue;
      }
      const dataUrl = await readFileAsDataUrl(file);
      const isVideo = file.type.startsWith('video/');
      built.push({
        dataUrl,
        asset: {
          id: `asset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          mimeType: file.type,
          kind: isVideo ? 'video' : 'image',
          size: file.size,
          role: items.length === 0 && i === 0 ? 'hero' : 'gallery',
          createdAt: new Date().toISOString(),
        },
      });
    }

    if (built.length > 0) {
      onAdd(built);
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files?.length) {
            void processFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition-all ${
          dragging
            ? 'border-sky-400 bg-sky-500/10'
            : 'border-white/15 bg-white/[0.02] hover:border-violet-400/60 hover:bg-violet-500/5'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void processFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-sky-500/25 text-sky-300">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="font-display text-sm font-semibold text-white">
          이미지·영상 파일을 끌어놓거나 클릭해 업로드
        </p>
        <p className="mt-1 text-xs text-slate-400">
          업로드된 이미지는 Gemini 비전 분석에도 활용되며 새로고침 후에도 유지됩니다
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400">
          업로드된 파일: <strong className="text-white">{items.length}개</strong>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={generatingAi}
            onClick={() => void handleGenerateAiHero()}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 disabled:opacity-50"
          >
            {generatingAi ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
            <span>{generatingAi ? 'AI 그리는 중...' : 'AI 이미지 자동 생성'}</span>
          </button>
          <button
            type="button"
            onClick={() => onAdd([createProceduralStudioAsset(items.length)])}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-[11px] font-medium text-violet-200 transition-colors hover:bg-violet-500/30"
          >
            <Sparkles className="h-3 w-3" />
            <span>샘플 추가</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-2.5">
          {items.map(({ asset, dataUrl }) => (
            <div
              key={asset.id}
              className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-black/40 p-2.5"
            >
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-slate-900">
                {asset.kind === 'video' ? (
                  <video src={dataUrl} muted className="h-full w-full object-cover" />
                ) : (
                  <img src={dataUrl} alt={asset.name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-medium text-white">
                  {asset.kind === 'video' ? (
                    <Film className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  ) : (
                    <ImageIcon className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  )}
                  <span className="truncate">{asset.name}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <select
                    value={asset.role}
                    onChange={(e) => onChangeRole(asset.id, e.target.value as AssetRole)}
                    aria-label="에셋 배치 위치"
                    className="rounded-md border border-white/15 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 focus:border-violet-400 focus:outline-none"
                  >
                    <option value="hero">메인 히어로 이미지</option>
                    <option value="feature">쇼케이스 / 핵심 소개</option>
                    <option value="gallery">갤러리 카드</option>
                    <option value="background">배경 비주얼</option>
                    <option value="logo">브랜드 로고</option>
                  </select>
                  <span className="font-mono-code text-[10px] text-slate-400">
                    {formatBytes(asset.size)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemove(asset.id)}
                title="파일 삭제"
                className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
