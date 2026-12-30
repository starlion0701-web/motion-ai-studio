import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Cpu,
  Download,
  Image as ImageIcon,
  Loader2,
  Play,
  Sparkles,
  Upload,
  Code2,
  Copy,
  CheckCircle2,
  AlertCircle,
  Wand2,
} from 'lucide-react';
import type { Scene3DPreset } from '../../types/designSchema';
import {
  fetchIntegrationsStatus,
  generateAiImageApi,
  generateBlenderScriptApi,
  generateCodexCodeApi,
  renderBlenderGlbApi,
  type IntegrationsStatus,
} from '../../services/apiClient';
import { useStudioStore } from '../../store/useStudioStore';
import { useReducedMotionPref } from '../../motion/hooks/useReducedMotionPref';
import { Interactive3DScene } from '../../motion/components/Interactive3DScene';

const PRESET_LABELS: { id: Exclude<Scene3DPreset, 'glb'>; label: string }[] = [
  { id: 'torus-knot', label: '크리스탈 토러스' },
  { id: 'cyber-rings', label: '사이버 링 오르빗' },
  { id: 'holo-cube', label: '홀로그램 큐브' },
  { id: 'neon-sphere', label: '네온 스피어' },
  { id: 'metallic-capsule', label: '메탈릭 캡슐' },
];

export const BlenderCodexHub: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const attach3DSceneToActiveProject = useStudioStore((s) => s.attach3DSceneToActiveProject);
  const addGeneratedImageToActiveProject = useStudioStore((s) => s.addGeneratedImageToActiveProject);
  const addModel3DAssetToActiveProject = useStudioStore((s) => s.addModel3DAssetToActiveProject);
  const pushToast = useStudioStore((s) => s.pushToast);

  const reducedMotion = useReducedMotionPref(reducedMotionOverride);
  const activeProject = projects.find((p) => p.id === activeProjectId);
  const primaryColor = activeProject?.design.theme.primaryAccent ?? '#8b5cf6';
  const secondaryColor = activeProject?.design.theme.secondaryAccent ?? '#38bdf8';

  const [status, setStatus] = useState<IntegrationsStatus | null>(null);

  // Blender 3D state
  const [prompt3d, setPrompt3d] = useState('네온 보라빛이 감도는 미래형 공간 음향 스피커 오브제');
  const [preset, setPreset] = useState<Scene3DPreset>('torus-knot');
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [glbPreviewUrl, setGlbPreviewUrl] = useState<string | undefined>(undefined);
  const [glbAssetId, setGlbAssetId] = useState<string | undefined>(undefined);
  const [blenderScript, setBlenderScript] = useState('');
  const [blenderSummary, setBlenderSummary] = useState('');
  const [loading3d, setLoading3d] = useState(false);
  const [renderingGlb, setRenderingGlb] = useState(false);
  const glbInputRef = useRef<HTMLInputElement | null>(null);

  // AI Image generator state
  const [imagePrompt, setImagePrompt] = useState('프리미엄 다크 퓨처리스틱 AI 브랜드 히어로 3D 유리 조형물');
  const [generatedImgUrl, setGeneratedImgUrl] = useState<string | null>(null);
  const [generatingImg, setGeneratingImg] = useState(false);

  // Codex / Code Engine state
  const [codexPrompt, setCodexPrompt] = useState('마우스 움직임에 반응하는 3D 인터랙티브 제품 스펙 카드 컴포넌트');
  const [codexResult, setCodexResult] = useState<{
    engine: string;
    component_name: string;
    summary: string;
    code: string;
    codex_prompt: string;
  } | null>(null);
  const [loadingCodex, setLoadingCodex] = useState(false);

  useEffect(() => {
    void fetchIntegrationsStatus().then(setStatus);
  }, []);

  const handleGenerateBlender = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt3d.trim()) return;
    setLoading3d(true);
    const res = await generateBlenderScriptApi(prompt3d.trim(), primaryColor, secondaryColor);
    setBlenderScript(res.script);
    setBlenderSummary(res.summary);
    setPreset(res.web_preset);
    setGlbPreviewUrl(undefined);
    setGlbAssetId(undefined);
    setLoading3d(false);
    pushToast('success', 'Blender Python(.py) 스크립트와 실시간 웹 3D 프리뷰를 생성했습니다!');
  };

  const handleRunLocalBlender = async () => {
    if (!blenderScript.trim()) return;
    setRenderingGlb(true);
    const res = await renderBlenderGlbApi(blenderScript);
    setRenderingGlb(false);
    if (res.ok && res.data_url) {
      const savedAsset = await addModel3DAssetToActiveProject(
        res.filename || 'blender-scene.glb',
        res.data_url
      );
      setGlbPreviewUrl(res.data_url);
      setGlbAssetId(savedAsset?.id);
      setPreset('glb');
      pushToast('success', res.message);
    } else {
      pushToast('warning', res.message);
    }
  };

  const handleGlbUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      const asset = await addModel3DAssetToActiveProject(file.name, dataUrl);
      setGlbPreviewUrl(dataUrl);
      setGlbAssetId(asset?.id);
      setPreset('glb');
      pushToast('success', `"${file.name}" Blender 3D(.glb) 모델을 캔버스에 불러왔습니다!`);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPy = () => {
    if (!blenderScript) return;
    const blob = new Blob([blenderScript], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'motion_studio_blender_scene.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('info', 'Blender 실행 스크립트(.py)를 다운로드했습니다.');
  };

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) return;
    setGeneratingImg(true);
    const res = await generateAiImageApi(imagePrompt.trim(), primaryColor, secondaryColor);
    setGeneratingImg(false);
    if (res.ok && res.data_url) {
      setGeneratedImgUrl(res.data_url);
      pushToast('success', res.message);
    }
  };

  const handleGenerateCodex = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codexPrompt.trim()) return;
    setLoadingCodex(true);
    const res = await generateCodexCodeApi(
      codexPrompt.trim(),
      activeProject?.name ?? 'MOTION AI STUDIO'
    );
    setLoadingCodex(false);
    setCodexResult(res);
    pushToast('success', `${res.component_name} 커스텀 코드를 생성했습니다.`);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast('info', `${label} 클립보드에 복사했습니다.`);
    } catch {
      pushToast('warning', '복사에 실패했습니다.');
    }
  };

  return (
    <div className="studio-grid-bg min-h-[calc(100vh-3.5rem)] px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* 상단 헤더 + 실시간 연동 상태 */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
              <Box className="h-4 w-4" />
              <span>CODEX + BLENDER 3D · AI 비주얼 통합 스튜디오</span>
            </div>
            <h1 className="font-display mt-1 text-3xl font-bold text-white">
              3D 모델 · AI 이미지 · Codex 코드 연동 허브
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Blender 3D 스크립트 생성 및 `.glb` 업로드, Gemini AI 고화질 이미지 생성, Codex 커스텀 코드 생성을 한 곳에서 실행해 웹사이트에 바로 삽입합니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px]">
            <div className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5">
              {status?.blender_installed ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
              )}
              <span>
                Blender:{' '}
                <strong className="text-white">
                  {status?.blender_installed ? '로컬 연동됨' : '웹 3D + .py/.glb 모드'}
                </strong>
              </span>
            </div>
            <div className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5">
              <Cpu className="h-3.5 w-3.5 text-violet-400" />
              <span>
                코드 엔진:{' '}
                <strong className="text-sky-300">
                  {status?.openai_configured ? 'OpenAI Codex 연동' : 'Gemini 코드 엔진 자동 활성'}
                </strong>
              </span>
            </div>
            <div className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                AI 이미지: <strong className="text-emerald-300">{status?.image_model ?? '준비됨'}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* 섹션 1: Blender 3D + 실시간 Three.js GLB 스튜디오 */}
        <section className="glass-panel grid grid-cols-1 gap-6 rounded-2xl p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <Box className="h-5 w-5 text-violet-400" />
                <span>Blender 3D 씬 생성 & 실시간 .glb 뷰어</span>
              </h2>
              <input
                ref={glbInputRef}
                type="file"
                accept=".glb,.gltf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleGlbUpload(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => glbInputRef.current?.click()}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Blender .glb 업로드</span>
              </button>
            </div>

            <Interactive3DScene
              preset={preset}
              glbDataUrl={glbPreviewUrl}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              wireframe={wireframe}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
              className="h-72 w-full"
            />

            {/* 3D 프리셋 및 컨트롤 */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PRESET_LABELS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPreset(item.id);
                      setGlbPreviewUrl(undefined);
                    }}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      preset === item.id
                        ? 'bg-violet-600 text-white'
                        : 'border border-white/10 bg-black/35 text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setWireframe((v) => !v)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 ${
                    wireframe
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-white/10 bg-black/30 text-slate-400'
                  }`}
                >
                  와이어프레임
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 ${
                    autoRotate
                      ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                      : 'border-white/10 bg-black/30 text-slate-400'
                  }`}
                >
                  자동 회전
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                void attach3DSceneToActiveProject({
                  preset,
                  modelAssetId: glbAssetId,
                  wireframe,
                  autoRotate,
                  speed: 1.0,
                }, blenderScript || undefined)
              }
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 py-3 text-xs font-bold text-white shadow-lg hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" />
              <span>이 3D 오브젝트를 현재 웹사이트에 바로 삽입하기</span>
            </button>
          </div>

          {/* 우측: Blender bpy Python 자동 생성기 */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-violet-300">
                AI Blender Python (`bpy`) 3D 모델 자동 생성기
              </div>
              <form onSubmit={(e) => void handleGenerateBlender(e)} className="flex gap-2">
                <input
                  type="text"
                  value={prompt3d}
                  onChange={(e) => setPrompt3d(e.target.value)}
                  placeholder="원하는 3D 오브제를 한국어로 설명하세요..."
                  className="flex-1 rounded-xl border border-white/12 bg-black/45 px-3.5 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading3d}
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                >
                  {loading3d ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                  <span>bpy 생성</span>
                </button>
              </form>

              {blenderSummary && (
                <p className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-100">
                  {blenderSummary}
                </p>
              )}

              <pre className="font-mono-code h-56 overflow-auto rounded-xl border border-white/10 bg-[#05070e] p-3.5 text-[11px] leading-relaxed text-sky-100">
                {blenderScript ||
                  '# 상단에 원하는 3D 모델을 입력하고 [bpy 생성]을 누르면\n# Blender 4.x에서 바로 실행해 .glb로 추출할 수 있는 Python 코드가 자동 생성됩니다.'}
              </pre>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!blenderScript}
                onClick={handleDownloadPy}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Blender .py 다운로드</span>
              </button>
              <button
                type="button"
                disabled={!blenderScript || renderingGlb}
                onClick={() => void handleRunLocalBlender()}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-40"
              >
                {renderingGlb ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                <span>
                  {status?.blender_installed ? '로컬 Blender로 GLB 자동 추출' : '로컬 Blender 연동 실행 확인'}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* 섹션 2: AI 이미지 자동 생성 + Codex 커스텀 코드 생성기 */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* AI 이미지 자동 생성 */}
          <section className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-6 lg:col-span-6">
            <div className="space-y-4">
              <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <ImageIcon className="h-5 w-5 text-emerald-400" />
                <span>AI 맞춤 이미지 자동 생성 (Gemini Image)</span>
              </h2>
              <form onSubmit={(e) => void handleGenerateImage(e)} className="flex gap-2">
                <input
                  type="text"
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="웹사이트에 넣고 싶은 이미지를 설명하세요..."
                  className="flex-1 rounded-xl border border-white/12 bg-black/45 px-3.5 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={generatingImg}
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {generatingImg ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>이미지 생성</span>
                </button>
              </form>

              <div className="flex h-56 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/50">
                {generatedImgUrl ? (
                  <img
                    src={generatedImgUrl}
                    alt="AI 생성 이미지"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <p className="px-6 text-center text-xs text-slate-400">
                    사진이 없어도 괜찮습니다. 위 버튼을 누르면 Gemini가 브랜드 색상에 맞는 고화질 이미지를 즉시 그려줍니다.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!generatedImgUrl}
              onClick={() => {
                if (!generatedImgUrl) return;
                void addGeneratedImageToActiveProject(
                  `ai-image-${Date.now().toString(36)}.png`,
                  generatedImgUrl,
                  true
                );
              }}
              className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-emerald-600 to-sky-500 py-2.5 text-xs font-bold text-white hover:brightness-110 disabled:opacity-40"
            >
              생성된 이미지를 현재 프로젝트 히어로에 바로 적용하기
            </button>
          </section>

          {/* Codex / Multi-AI 커스텀 코드 브릿지 */}
          <section className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-6 lg:col-span-6">
            <div className="space-y-4">
              <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <Code2 className="h-5 w-5 text-sky-400" />
                <span>Codex · AI 커스텀 컴포넌트 코드 브릿지</span>
              </h2>
              <form onSubmit={(e) => void handleGenerateCodex(e)} className="flex gap-2">
                <input
                  type="text"
                  value={codexPrompt}
                  onChange={(e) => setCodexPrompt(e.target.value)}
                  placeholder="추가하고 싶은 커스텀 React/Three.js 기능을 적어 주세요..."
                  className="flex-1 rounded-xl border border-white/12 bg-black/45 px-3.5 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loadingCodex}
                  className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
                >
                  {loadingCodex ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Cpu className="h-3.5 w-3.5" />}
                  <span>코드 생성</span>
                </button>
              </form>

              {codexResult && (
                <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-100">
                  <strong className="text-white">{codexResult.component_name}</strong> ({codexResult.engine}) — {codexResult.summary}
                </div>
              )}

              <pre className="font-mono-code h-44 overflow-auto rounded-xl border border-white/10 bg-[#05070e] p-3.5 text-[11px] leading-relaxed text-emerald-100">
                {codexResult?.code ||
                  '// Codex(OPENAI_API_KEY) 또는 내장 Gemini 코드 엔진으로\n// React + TypeScript + Three.js 커스텀 컴포넌트 코드를 즉시 생성합니다.'}
              </pre>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!codexResult?.code}
                onClick={() => codexResult && void copyText(codexResult.code, '컴포넌트 코드를')}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>React 코드 복사</span>
              </button>
              <button
                type="button"
                disabled={!codexResult?.codex_prompt}
                onClick={() => codexResult && void copyText(codexResult.codex_prompt, 'Codex 지시 프롬프트를')}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 py-2.5 text-xs font-semibold text-violet-100 hover:bg-violet-500/25 disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Codex CLI 프롬프트 복사</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
