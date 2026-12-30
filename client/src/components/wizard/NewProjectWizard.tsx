import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Palette,
  Sliders,
  CheckCircle2,
  Loader2,
  Link2,
  Wand2,
  Search,
  Zap,
  SlidersHorizontal,
} from 'lucide-react';
import type { DesignStylePreset } from '../../types/designSchema';
import type { AssetRole, ConceptBrief } from '../../types/project';
import { useStudioStore } from '../../store/useStudioStore';
import { useReducedMotionPref } from '../../motion/hooks/useReducedMotionPref';
import { MagneticButton } from '../../motion/components';
import { analyzeReferenceUrlApi, type UrlAnalysisResult } from '../../services/apiClient';
import { AssetUploader, type DraftUploadedAsset } from './AssetUploader';

interface NewProjectWizardProps {
  initialPrompt?: string;
}

const STYLE_OPTIONS: {
  id: DesignStylePreset;
  name: string;
  desc: string;
  primary: string;
  secondary: string;
}[] = [
  {
    id: 'dark-futuristic',
    name: '다크 퓨처리스틱',
    desc: '딥 퍼플 + 네온 블루 글래스모피즘',
    primary: '#8b5cf6',
    secondary: '#38bdf8',
  },
  {
    id: 'cyber-luxury',
    name: '사이버 럭셔리',
    desc: '네온 시안 하이테크 + 정밀 그리드 UI',
    primary: '#00e5ff',
    secondary: '#a855f7',
  },
  {
    id: 'spatial-minimal',
    name: '공간 미니멀',
    desc: '절제된 여백 + 부드러운 패럴랙스',
    primary: '#6366f1',
    secondary: '#22d3ee',
  },
  {
    id: 'neon-editorial',
    name: '네온 에디토리얼',
    desc: '대담한 매거진 타이포 + 마젠타 글로우',
    primary: '#c084fc',
    secondary: '#f472b6',
  },
];

const QUICK_GOALS = [
  {
    label: '🏢 브랜드 · 기업 소개',
    name: '네뷸라 스튜디오',
    prompt:
      '신뢰감 있고 세련된 브랜드 소개 웹사이트. 첫 화면에 강한 임팩트를 주고, 핵심 강점 카드 3개와 문의 유도 섹션을 AI가 보기 좋게 구성해 줘.',
    style: 'dark-futuristic' as DesignStylePreset,
    primary: '#8b5cf6',
    secondary: '#38bdf8',
    audience: '브랜드 고객 및 파트너',
  },
  {
    label: '🚀 AI · 앱 서비스 런칭',
    name: '보텍스 AI 플랫폼',
    prompt:
      '차세대 AI 서비스 런칭 랜딩 페이지. 핵심 기능, 성능 수치, 고객이 바로 체험 버튼을 누르고 싶게 만드는 설득력 있는 구성으로 자동 제작해 줘.',
    style: 'cyber-luxury' as DesignStylePreset,
    primary: '#00e5ff',
    secondary: '#a855f7',
    audience: '스타트업 및 IT 사용자',
  },
  {
    label: '✨ 제품 · 쇼핑 브랜드',
    name: '오르빗 플래그십 스토어',
    prompt:
      '고급스럽고 감각적인 프리미엄 제품 런칭 페이지. 제품 이미지가 돋보이는 3D 쇼케이스와 부드러운 모션으로 구매 욕구를 높여 줘.',
    style: 'neon-editorial' as DesignStylePreset,
    primary: '#c084fc',
    secondary: '#f472b6',
    audience: '트렌드 감도 높은 소비자',
  },
  {
    label: '🎓 클래스 · 이벤트 모집',
    name: '크리에이티브 마스터클래스',
    prompt:
      '온라인 강의·워크숍 참가자 모집 페이지. 커리큘럼 안내, 수강 혜택, 신청 버튼까지 초보자도 이해하기 쉽게 자동으로 완성해 줘.',
    style: 'spatial-minimal' as DesignStylePreset,
    primary: '#6366f1',
    secondary: '#22d3ee',
    audience: '예비 수강생 및 참가자',
  },
];

const INTENSITY_LABELS: { id: 'subtle' | 'studio' | 'cinematic'; label: string }[] = [
  { id: 'subtle', label: '절제됨' },
  { id: 'studio', label: '표준' },
  { id: 'cinematic', label: '시네마틱' },
];

const PIPELINE_STEPS = [
  '입력 컨셉·참고 URL·이미지 분위기 분석',
  '페이지·섹션 아키텍처 및 한국어 카피 자동 작성',
  '22종 모션 레지스트리 최적 인터랙션 자동 안무',
  'AI 디자인 컴파일러 JSON 스키마 검증 완료',
];

const METHOD_BADGE: Record<string, string> = {
  'direct-html': '직접 페이지 분석 완료',
  'tavily-ai': 'AI 웹 검색 + 스타일 분석 완료',
  'gemini-brand': 'Gemini 브랜드 스타일 분석 완료',
  'domain-fallback': '기본 스타일 추천 적용',
};

export const NewProjectWizard: React.FC<NewProjectWizardProps> = ({ initialPrompt = '' }) => {
  const setView = useStudioStore((s) => s.setView);
  const createProjectFromConcept = useStudioStore((s) => s.createProjectFromConcept);
  const isGenerating = useStudioStore((s) => s.isGenerating);
  const apiStatus = useStudioStore((s) => s.apiStatus);
  const pushToast = useStudioStore((s) => s.pushToast);
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const reducedMotion = useReducedMotionPref(reducedMotionOverride);

  const [mode, setMode] = useState<'auto' | 'detailed'>('auto');
  const [projectName, setProjectName] = useState('노바 인터랙티브 스튜디오');
  const [prompt, setPrompt] = useState(
    initialPrompt ||
      '고급 모션 디자인, 3D 리퀴드 셰이더 히어로, 3D 틸트 카드, 마그네틱 버튼이 결합된 AI 크리에이티브 플랫폼 웹사이트'
  );
  const [stylePreset, setStylePreset] = useState<DesignStylePreset>('dark-futuristic');
  const [primaryColor, setPrimaryColor] = useState('#8b5cf6');
  const [secondaryColor, setSecondaryColor] = useState('#38bdf8');
  const [motionIntensity, setMotionIntensity] = useState<'subtle' | 'studio' | 'cinematic'>(
    'cinematic'
  );
  const [targetAudience, setTargetAudience] = useState('크리에이티브 팀 · 스타트업');
  const [headlineIdea, setHeadlineIdea] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [analyzingUrl, setAnalyzingUrl] = useState(false);
  const [urlAnalysis, setUrlAnalysis] = useState<UrlAnalysisResult | null>(null);
  const [draftAssets, setDraftAssets] = useState<DraftUploadedAsset[]>([]);
  const [compileStage, setCompileStage] = useState<number>(-1);

  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const handleStyleSelect = (preset: (typeof STYLE_OPTIONS)[number]) => {
    setStylePreset(preset.id);
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
  };

  const handleAnalyzeUrl = async () => {
    if (!referenceUrl.trim()) {
      pushToast('warning', '분석할 참고 웹사이트 주소를 먼저 입력해 주세요. (예: stripe.com)');
      return;
    }
    setAnalyzingUrl(true);
    const result = await analyzeReferenceUrlApi(referenceUrl.trim());
    setUrlAnalysis(result);
    setAnalyzingUrl(false);

    // Auto-apply extracted colors & preset right away in Beginner Auto mode!
    if (result.ok) {
      if (result.stylePreset) setStylePreset(result.stylePreset);
      if (result.colors && result.colors[0]) setPrimaryColor(result.colors[0]);
      if (result.colors && result.colors[1]) setSecondaryColor(result.colors[1]);
      pushToast('success', result.message);
    } else {
      pushToast('warning', result.message);
    }
  };

  const handleApplyUrlConcept = () => {
    if (!urlAnalysis?.ok) return;
    if (urlAnalysis.colors && urlAnalysis.colors[0]) setPrimaryColor(urlAnalysis.colors[0]);
    if (urlAnalysis.colors && urlAnalysis.colors[1]) setSecondaryColor(urlAnalysis.colors[1]);
    if (urlAnalysis.stylePreset) setStylePreset(urlAnalysis.stylePreset);
    if (urlAnalysis.recommendedConcept) {
      setPrompt(urlAnalysis.recommendedConcept);
    }
    pushToast('success', '참고 사이트 분석 결과를 컨셉과 색상 테마에 자동 적용했습니다!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const autoName =
      projectName.trim() ||
      prompt
        .trim()
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .split(/\s+/)
        .slice(0, 3)
        .join(' ') ||
      'AI 자동 제작 웹사이트';

    for (let i = 0; i < PIPELINE_STEPS.length; i++) {
      setCompileStage(i);
      await new Promise((r) => window.setTimeout(r, 170));
    }

    const concept: ConceptBrief = {
      prompt: prompt.trim(),
      stylePreset,
      targetAudience: targetAudience.trim(),
      referenceUrl: referenceUrl.trim(),
      headlineIdea: headlineIdea.trim(),
      primaryColor,
      secondaryColor,
      motionIntensity,
    };

    try {
      await createProjectFromConcept(autoName, concept, draftAssets);
    } finally {
      setCompileStage(-1);
    }
  };

  return (
    <div className="aurora-glow studio-grid-bg min-h-[calc(100vh-3.5rem)] px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* 상단 헤더 */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="mb-2 inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>대시보드로 돌아가기</span>
            </button>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              새 프로젝트 · AI 자동 웹사이트 생성
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              디자인 지식이 없어도 괜찮습니다. 원하는 웹사이트를 한 줄로 설명하면 AI가 색상·문구·배치·모션까지 자동으로 완성합니다.
            </p>
          </div>

          {/* 간편 자동 모드 vs 상세 설정 전환 */}
          <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-black/50 p-1">
            <button
              type="button"
              onClick={() => setMode('auto')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === 'auto'
                  ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>간편 자동 모드 (추천)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('detailed')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                mode === 'detailed'
                  ? 'bg-violet-600 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>상세 직접 설정</span>
            </button>
          </div>
        </div>

        {/* 목적별 원클릭 시작 카드 */}
        <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {QUICK_GOALS.map((goal) => (
            <button
              key={goal.label}
              type="button"
              onClick={() => {
                setProjectName(goal.name);
                setPrompt(goal.prompt);
                setStylePreset(goal.style);
                setPrimaryColor(goal.primary);
                setSecondaryColor(goal.secondary);
                setTargetAudience(goal.audience);
                pushToast('info', `"${goal.label}" 추천 구성을 불러왔습니다.`);
              }}
              className="glass-card neon-border-hover cursor-pointer rounded-xl px-3.5 py-3 text-left transition-all"
            >
              <div className="text-xs font-bold text-white">{goal.label}</div>
              <div className="mt-1 line-clamp-1 text-[11px] text-slate-400">{goal.name}</div>
            </button>
          ))}
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 좌측 */}
          <div className="space-y-6 lg:col-span-7">
            <div className="glass-panel space-y-5 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {mode === 'auto'
                      ? '1. 만들고 싶은 웹사이트를 편하게 적어 주세요 (AI가 나머지 자동 결정)'
                      : '1. 웹사이트 컨셉 및 상세 정보 입력'}
                  </span>
                </div>
                <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-medium text-sky-300">
                  {apiStatus.mode === 'live' ? 'Gemini 실시간 AI' : '로컬 데모 엔진'}
                </span>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  프로젝트(브랜드) 이름
                </label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="예: 에테르 디자인 스튜디오"
                  className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  어떤 웹사이트를 만들고 싶으신가요? *
                </label>
                <textarea
                  required
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="예: 감각적인 프리미엄 커피 브랜드 홍보 사이트 만들어 줘. 제품 소개랑 매장 예약 버튼이 있으면 좋겠어."
                  className="w-full resize-none rounded-xl border border-white/12 bg-black/45 px-3.5 py-3 text-sm leading-relaxed text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>

              {/* 참고 URL 분석기 (3단계 안전 폴백 적용 — HTTPError 해결!) */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-3.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Link2 className="h-3.5 w-3.5 text-sky-400" />
                  <span>참고하고 싶은 웹사이트 주소 (선택 · https:// 없이 도메인만 입력 가능)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={referenceUrl}
                    onChange={(e) => setReferenceUrl(e.target.value)}
                    placeholder="예: apple.com, linear.app, toss.im"
                    className="flex-1 rounded-xl border border-white/12 bg-black/50 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={analyzingUrl}
                    onClick={() => void handleAnalyzeUrl()}
                    className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
                  >
                    {analyzingUrl ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Search className="h-3.5 w-3.5" />
                    )}
                    <span>스타일 분석</span>
                  </button>
                </div>

                {urlAnalysis && (
                  <div className="rounded-lg border border-sky-500/30 bg-black/50 p-3 text-xs">
                    {urlAnalysis.ok ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{urlAnalysis.title}</span>
                            {urlAnalysis.method && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                                {METHOD_BADGE[urlAnalysis.method] ?? '분석 완료'}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={handleApplyUrlConcept}
                            className="cursor-pointer rounded-md bg-violet-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-violet-500"
                          >
                            추천 컨셉·색상 적용
                          </button>
                        </div>
                        {urlAnalysis.description && (
                          <p className="text-[11px] leading-relaxed text-slate-300">
                            {urlAnalysis.description}
                          </p>
                        )}
                        {urlAnalysis.colors && urlAnalysis.colors.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] text-slate-400">자동 추출/추천 색상:</span>
                            {urlAnalysis.colors.map((c) => (
                              <span
                                key={c}
                                className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono-code text-[10px] text-slate-200"
                              >
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: c }}
                                />
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-amber-200">{urlAnalysis.message}</p>
                    )}
                  </div>
                )}
              </div>

              {/* 상세 모드 전용 추가 필드 */}
              {mode === 'detailed' && (
                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      주요 대상 / 업종
                    </label>
                    <input
                      type="text"
                      value={targetAudience}
                      onChange={(e) => setTargetAudience(e.target.value)}
                      placeholder="예: AI 스타트업, 디자인 에이전시"
                      className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      메인 제목 아이디어 (선택)
                    </label>
                    <input
                      type="text"
                      value={headlineIdea}
                      onChange={(e) => setHeadlineIdea(e.target.value)}
                      placeholder="비워두면 AI가 자동 작성"
                      className="w-full rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 상세 모드에서만 노출되는 수동 컬러/모션 미세 설정 */}
            {mode === 'detailed' && (
              <div className="glass-panel space-y-5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                  <Palette className="h-4 w-4" />
                  <span>2. 디자인 스타일 & 모션 강도 직접 선택</span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {STYLE_OPTIONS.map((opt) => {
                    const selected = stylePreset === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleStyleSelect(opt)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-violet-400 bg-violet-500/15 shadow-lg shadow-violet-500/15'
                            : 'border-white/10 bg-black/35 hover:border-white/25'
                        }`}
                      >
                        <div>
                          <div className="font-display text-sm font-semibold text-white">
                            {opt.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">{opt.desc}</div>
                        </div>
                        <div className="flex items-center gap-1">
                          <span
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: opt.primary }}
                          />
                          <span
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: opt.secondary }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">메인 포인트 색상</label>
                    <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                      />
                      <span className="font-mono-code text-xs text-slate-200">{primaryColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-300">보조 포인트 색상</label>
                    <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5">
                      <input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                      />
                      <span className="font-mono-code text-xs text-slate-200">{secondaryColor}</span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-xs text-slate-300">
                      <Sliders className="h-3 w-3 text-violet-400" />
                      <span>모션 연출 강도</span>
                    </label>
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/12 bg-black/45 p-1">
                      {INTENSITY_LABELS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setMotionIntensity(item.id)}
                          className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                            motionIntensity === item.id
                              ? 'bg-violet-600 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 우측: 미디어 업로드 + 자동 생성 실행 */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="glass-panel flex-1 space-y-5 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-fuchsia-300">
                <Wand2 className="h-4 w-4" />
                <span>{mode === 'auto' ? '2. 사진·영상 올리기 (선택 · 없으면 AI가 알아서 구성)' : '3. 이미지 및 영상 파일 업로드'}</span>
              </div>

              <AssetUploader
                items={draftAssets}
                onAdd={(entries) => setDraftAssets((prev) => [...entries, ...prev])}
                onChangeRole={(assetId, role: AssetRole) =>
                  setDraftAssets((prev) =>
                    prev.map((d) =>
                      d.asset.id === assetId ? { ...d, asset: { ...d.asset, role } } : d
                    )
                  )
                }
                onRemove={(assetId) =>
                  setDraftAssets((prev) => prev.filter((d) => d.asset.id !== assetId))
                }
              />
            </div>

            <div className="glass-panel rounded-2xl p-6">
              {compileStage >= 0 && (
                <div className="mb-4 space-y-2 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5">
                  {PIPELINE_STEPS.map((label, idx) => (
                    <div
                      key={label}
                      className={`flex items-center gap-2 text-xs ${
                        idx <= compileStage ? 'text-white' : 'text-slate-500'
                      }`}
                    >
                      {idx < compileStage ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : idx === compileStage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                      ) : (
                        <span className="h-3.5 w-3.5 rounded-full border border-slate-600" />
                      )}
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              )}

              <MagneticButton
                type="submit"
                disabled={isGenerating}
                strength={0.22}
                reducedMotion={reducedMotion}
                className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-sky-500 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-600/30 transition-all hover:brightness-110 disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AI가 웹사이트를 자동 설계·검증 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>AI가 디자인·모션까지 자동 완성하기</span>
                  </>
                )}
              </MagneticButton>
              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                완성 후에도 편집기에서 말 한마디로 전체 스타일을 언제든 바꿀 수 있습니다.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
