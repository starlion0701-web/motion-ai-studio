import React, { useState } from 'react';
import { Type, Palette, Sparkles, RotateCcw, Plus, Trash2, Wand2, Loader2, Zap } from 'lucide-react';
import type { LayoutVariant } from '../../types/designSchema';
import type { ImplementedMotionId } from '../../types/motion';
import { MOTION_REGISTRY, MOTION_REGISTRY_LIST } from '../../motion/registry';
import { CHOREOGRAPHY_PRESETS, VIBE_PACKS } from '../../data/autoDirector';
import { useStudioStore } from '../../store/useStudioStore';

export const RightInspector: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const activePageId = useStudioStore((s) => s.activePageId);
  const selectedSectionId = useStudioStore((s) => s.selectedSectionId);
  const isRevising = useStudioStore((s) => s.isRevising);

  const updateSection = useStudioStore((s) => s.updateSection);
  const updateSectionMotion = useStudioStore((s) => s.updateSectionMotion);
  const updateTheme = useStudioStore((s) => s.updateTheme);
  const triggerReplay = useStudioStore((s) => s.triggerReplay);
  const assignAssetToSection = useStudioStore((s) => s.assignAssetToSection);
  const applyVibePack = useStudioStore((s) => s.applyVibePack);
  const applyChoreography = useStudioStore((s) => s.applyChoreography);
  const reviseActiveDesignWithAi = useStudioStore((s) => s.reviseActiveDesignWithAi);

  // Default to "AI 자동" tab so non-designers get 1-click controls first!
  const [tab, setTab] = useState<'ai' | 'content' | 'design' | 'motion'>('ai');

  const activeProject = projects.find((p) => p.id === activeProjectId);
  if (!activeProject) return null;

  const activePage =
    activeProject.design.pages.find((p) => p.id === activePageId) ??
    activeProject.design.pages[0];
  const section = activePage?.sections.find((s) => s.id === selectedSectionId) ?? null;
  const { theme } = activeProject.design;

  const entranceOptions = MOTION_REGISTRY_LIST.filter(
    (m) => m.usageSlot === 'entrance' || m.id === 'infinite-marquee'
  );
  const interactionOptions = MOTION_REGISTRY_LIST.filter(
    (m) => m.usageSlot === 'interaction'
  );

  const activeEntranceMeta = section ? MOTION_REGISTRY[section.motion.entrance] : null;
  const activeInteractionMeta =
    section && section.motion.interaction !== 'none'
      ? MOTION_REGISTRY[section.motion.interaction]
      : null;

  return (
    <aside className="glass-panel flex h-full w-72 shrink-0 flex-col border-l border-white/10 xl:w-80">
      {/* 상단 4탭: AI 자동 (기본) + 수동 편집 탭 */}
      <div className="grid grid-cols-4 border-b border-white/10 p-1.5">
        {[
          { id: 'ai', label: 'AI 자동', icon: <Wand2 className="h-3.5 w-3.5" /> },
          { id: 'content', label: '콘텐츠', icon: <Type className="h-3.5 w-3.5" /> },
          { id: 'design', label: '디자인', icon: <Palette className="h-3.5 w-3.5" /> },
          { id: 'motion', label: '모션', icon: <Sparkles className="h-3.5 w-3.5" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'ai' | 'content' | 'design' | 'motion')}
            className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition-colors ${
              tab === item.id
                ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        {/* AI 자동 탭 (비전문가 원클릭 디자인/모션 컨트롤) */}
        {tab === 'ai' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-[11px] leading-relaxed text-violet-100">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-white">
                <Zap className="h-3.5 w-3.5 text-sky-300" />
                <span>원클릭 자동 디자인 · 모션</span>
              </div>
              색상·폰트·애니메이션 수치를 일일이 조정하지 않아도 아래 버튼 한 번으로 전체 웹사이트 분위기가 자동 완성됩니다. (마음에 안 들면 상단 <strong className="text-sky-200">실행 취소</strong>로 즉시 복구)
            </div>

            {/* 1. 원클릭 디자인 분위기 팩 6종 */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-sky-300">
                1. 원클릭 디자인 분위기 팩 (전체 자동 변경)
              </div>
              <div className="grid grid-cols-1 gap-2">
                {VIBE_PACKS.map((pack) => {
                  const isCurrent =
                    theme.primaryAccent.toLowerCase() === pack.theme.primaryAccent.toLowerCase() &&
                    theme.background.toLowerCase() === pack.theme.background.toLowerCase();
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => void applyVibePack(pack.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-2.5 text-left transition-all ${
                        isCurrent
                          ? 'border-violet-400 bg-violet-500/20'
                          : 'border-white/10 bg-black/35 hover:border-violet-400/50 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">{pack.name}</span>
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-sky-200">
                            {pack.badge}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[10px] text-slate-400">
                          {pack.subtitle}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 pl-2">
                        {pack.previewColors.map((col) => (
                          <span
                            key={col}
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: col }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 원클릭 모션 자동 안무 3종 */}
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-[11px] font-semibold text-violet-300">
                2. 원클릭 모션 자동 안무 (전 섹션 자동 조화)
              </div>
              <div className="space-y-1.5">
                {CHOREOGRAPHY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => void applyChoreography(preset.id)}
                    className="w-full cursor-pointer rounded-xl border border-white/10 bg-black/35 p-2.5 text-left transition-colors hover:border-sky-400/50 hover:bg-sky-500/10"
                  >
                    <div className="text-xs font-bold text-white">{preset.name}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{preset.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. 선택한 섹션만 AI 원클릭 리디자인 */}
            {section && (
              <div className="space-y-2 border-t border-white/10 pt-4">
                <div className="text-[11px] font-semibold text-fuchsia-300">
                  3. 선택 섹션만 AI 자동 개선 ({section.name})
                </div>
                <div className="space-y-1.5">
                  {[
                    {
                      label: '✍️ 문구를 더 설득력 있게 다듬어 줘',
                      prompt: '이 섹션의 제목, 설명, 버튼 문구를 고객이 바로 반응하도록 훨씬 세련되고 설득력 있는 한국어 카피로 다시 작성해 줘.',
                    },
                    {
                      label: '🎬 이 섹션 모션·레이아웃 자동 최적화',
                      prompt: '이 섹션의 내용에 가장 잘 어울리는 레이아웃과 22종 모션 레지스트리 인터랙션을 자동으로 재배치해 줘.',
                    },
                    {
                      label: '✨ 더 트렌디하고 임팩트 있게 변신',
                      prompt: '이 섹션을 에이전시 포트폴리오급으로 임팩트 있는 문구와 생동감 넘치는 인터랙션으로 업그레이드해 줘.',
                    },
                  ].map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      disabled={isRevising}
                      onClick={() => void reviseActiveDesignWithAi(action.prompt, section.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-fuchsia-500/25 bg-fuchsia-500/10 px-3 py-2 text-left text-[11px] font-medium text-fuchsia-100 transition-colors hover:bg-fuchsia-500/20 disabled:opacity-50"
                    >
                      <span>{action.label}</span>
                      {isRevising && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab !== 'ai' && !section && (
          <p className="text-xs text-slate-400">
            편집할 섹션을 좌측 목록이나 중앙 미리보기에서 선택해 주세요.
          </p>
        )}

        {tab !== 'ai' && section && (
          <>
            {/* 콘텐츠 탭 */}
            {tab === 'content' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">섹션 이름</label>
                  <input
                    type="text"
                    value={section.name}
                    onChange={(e) =>
                      void updateSection(section.id, (s) => ({ ...s, name: e.target.value }))
                    }
                    className="w-full rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">상단 배지 문구</label>
                  <input
                    type="text"
                    value={section.eyebrow}
                    onChange={(e) =>
                      void updateSection(section.id, (s) => ({ ...s, eyebrow: e.target.value }))
                    }
                    className="w-full rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">메인 제목 (헤드라인)</label>
                  <textarea
                    rows={2}
                    value={section.headline}
                    onChange={(e) =>
                      void updateSection(section.id, (s) => ({ ...s, headline: e.target.value }))
                    }
                    className="w-full resize-none rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">설명 문구</label>
                  <textarea
                    rows={3}
                    value={section.subheadline}
                    onChange={(e) =>
                      void updateSection(section.id, (s) => ({
                        ...s,
                        subheadline: e.target.value,
                      }))
                    }
                    className="w-full resize-none rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">주요 버튼 문구</label>
                    <input
                      type="text"
                      value={section.ctaLabel ?? ''}
                      onChange={(e) =>
                        void updateSection(section.id, (s) => ({
                          ...s,
                          ctaLabel: e.target.value || undefined,
                        }))
                      }
                      placeholder="없음"
                      className="w-full rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">보조 버튼 문구</label>
                    <input
                      type="text"
                      value={section.ctaSecondaryLabel ?? ''}
                      onChange={(e) =>
                        void updateSection(section.id, (s) => ({
                          ...s,
                          ctaSecondaryLabel: e.target.value || undefined,
                        }))
                      }
                      placeholder="없음"
                      className="w-full rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    연결된 이미지 / 영상 파일
                  </label>
                  <select
                    value={section.assetId ?? ''}
                    onChange={(e) =>
                      void assignAssetToSection(section.id, e.target.value || undefined)
                    }
                    className="w-full rounded-lg border border-white/12 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    <option value="">연결된 파일 없음</option>
                    {activeProject.assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        [{a.kind === 'video' ? '영상' : '이미지'}] {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-white/10 pt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400">
                      카드 항목 ({section.items.length}개)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void updateSection(section.id, (s) => ({
                          ...s,
                          items: [
                            ...s.items,
                            {
                              id: `item-${Date.now().toString(36)}`,
                              title: `새 카드 ${s.items.length + 1}`,
                              description: '실시간으로 편집 가능한 인터랙티브 카드입니다.',
                              tag: '신규',
                            },
                          ],
                        }))
                      }
                      className="flex cursor-pointer items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] text-sky-300 hover:bg-white/15"
                    >
                      <Plus className="h-3 w-3" />
                      카드 추가
                    </button>
                  </div>

                  <div className="space-y-2">
                    {section.items.map((item) => (
                      <div
                        key={item.id}
                        className="space-y-1.5 rounded-xl border border-white/10 bg-black/35 p-2.5"
                      >
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              void updateSection(section.id, (s) => ({
                                ...s,
                                items: s.items.map((it) =>
                                  it.id === item.id ? { ...it, title: e.target.value } : it
                                ),
                              }))
                            }
                            className="flex-1 rounded border border-white/10 bg-black/40 px-2 py-1 text-xs font-medium text-white focus:border-violet-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              void updateSection(section.id, (s) => ({
                                ...s,
                                items: s.items.filter((it) => it.id !== item.id),
                              }))
                            }
                            title="카드 삭제"
                            className="cursor-pointer rounded p-1 text-slate-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={item.description}
                          placeholder="카드 설명 입력"
                          onChange={(e) =>
                            void updateSection(section.id, (s) => ({
                              ...s,
                              items: s.items.map((it) =>
                                it.id === item.id ? { ...it, description: e.target.value } : it
                              ),
                            }))
                          }
                          className="w-full rounded border border-white/10 bg-black/40 px-2 py-1 text-[11px] text-slate-300 focus:border-violet-400 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 디자인 탭 */}
            {tab === 'design' && (
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-400">
                    섹션 레이아웃 배치
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'centered', label: '중앙 정렬' },
                        { id: 'split-left', label: '좌측 미디어' },
                        { id: 'split-right', label: '우측 미디어' },
                        { id: 'bento-grid', label: '벤토 그리드' },
                      ] as { id: LayoutVariant; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          void updateSection(section.id, (s) => ({ ...s, layout: opt.id }))
                        }
                        className={`cursor-pointer rounded-lg border py-1.5 text-xs transition-colors ${
                          section.layout === opt.id
                            ? 'border-violet-400 bg-violet-500/20 text-white'
                            : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-400">
                    상하 여백 크기
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'compact', label: '좁게' },
                        { id: 'normal', label: '보통' },
                        { id: 'spacious', label: '넓게' },
                      ] as const
                    ).map((pad) => (
                      <button
                        key={pad.id}
                        type="button"
                        onClick={() =>
                          void updateSection(section.id, (s) => ({ ...s, paddingY: pad.id }))
                        }
                        className={`cursor-pointer rounded-lg border py-1.5 text-[11px] ${
                          section.paddingY === pad.id
                            ? 'border-sky-400 bg-sky-500/20 text-white'
                            : 'border-white/10 bg-black/30 text-slate-400'
                        }`}
                      >
                        {pad.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 border-t border-white/10 pt-4">
                  <div className="text-[11px] font-semibold text-violet-300">
                    전체 사이트 컬러 테마
                  </div>

                  {[
                    { key: 'primaryAccent' as const, label: '메인 포인트 색' },
                    { key: 'secondaryAccent' as const, label: '보조 포인트 색' },
                    { key: 'background' as const, label: '전체 배경 색' },
                    { key: 'surface' as const, label: '카드 표면 색' },
                  ].map((c) => (
                    <div key={c.key} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-300">{c.label}</span>
                      <div className="flex items-center gap-2 rounded-lg border border-white/12 bg-black/45 px-2 py-1">
                        <input
                          type="color"
                          value={theme[c.key]}
                          onChange={(e) => void updateTheme({ [c.key]: e.target.value })}
                          className="h-5 w-7 cursor-pointer border-0 bg-transparent"
                        />
                        <span className="font-mono-code text-[11px] text-slate-300">
                          {theme[c.key]}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div>
                    <label className="mb-1 block text-xs text-slate-300">제목 서체 스타일</label>
                    <select
                      value={theme.fontDisplay}
                      onChange={(e) =>
                        void updateTheme({
                          fontDisplay: e.target.value as 'Space Grotesk' | 'Syne' | 'Inter',
                        })
                      }
                      className="w-full rounded-lg border border-white/12 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="Space Grotesk">Space Grotesk (미래지향 테크)</option>
                      <option value="Syne">Syne (대담한 매거진 에디토리얼)</option>
                      <option value="Inter">Inter (모던 클린 SaaS)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-300">글래스모피즘 유리 블러</span>
                    <button
                      type="button"
                      onClick={() => void updateTheme({ glassmorphism: !theme.glassmorphism })}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        theme.glassmorphism
                          ? 'bg-violet-600 text-white'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {theme.glassmorphism ? '켜짐' : '꺼짐'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 모션 탭 */}
            {tab === 'motion' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={triggerReplay}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 py-2 text-xs font-semibold text-white shadow-md shadow-violet-600/25 hover:brightness-110"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>현재 섹션 애니메이션 다시 재생</span>
                </button>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    등장 / 스크롤 모션 선택
                  </label>
                  <select
                    value={section.motion.entrance}
                    onChange={(e) => {
                      void updateSectionMotion(section.id, {
                        entrance: e.target.value as ImplementedMotionId,
                      });
                      triggerReplay();
                    }}
                    className="w-full rounded-lg border border-white/12 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    {entranceOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.koreanLabel} ({m.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">
                    마우스 / 클릭 인터랙션 선택
                  </label>
                  <select
                    value={section.motion.interaction}
                    onChange={(e) =>
                      void updateSectionMotion(section.id, {
                        interaction: e.target.value as ImplementedMotionId | 'none',
                      })
                    }
                    className="w-full rounded-lg border border-white/12 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    <option value="none">사용 안 함</option>
                    {interactionOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.koreanLabel} ({m.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">배경 앰비언트 효과</label>
                  <select
                    value={section.motion.backgroundEffect}
                    onChange={(e) =>
                      void updateSectionMotion(section.id, {
                        backgroundEffect: e.target.value as
                          | 'liquid-background'
                          | 'morphing-shapes'
                          | 'none',
                      })
                    }
                    className="w-full rounded-lg border border-white/12 bg-slate-950 px-2.5 py-2 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    <option value="none">없음</option>
                    <option value="liquid-background">리퀴드 3D 셰이더 배경 (Three.js)</option>
                    <option value="morphing-shapes">유기적 모핑 오브 배경</option>
                  </select>
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-black/35 p-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-slate-300">재생 시간</span>
                      <span className="font-mono-code text-sky-300">
                        {section.motion.duration.toFixed(2)}초
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={2.2}
                      step={0.05}
                      value={section.motion.duration}
                      onChange={(e) =>
                        void updateSectionMotion(section.id, { duration: Number(e.target.value) })
                      }
                      className="w-full accent-violet-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-slate-300">시작 지연 시간</span>
                      <span className="font-mono-code text-sky-300">
                        {section.motion.delay.toFixed(2)}초
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.8}
                      step={0.05}
                      value={section.motion.delay}
                      onChange={(e) =>
                        void updateSectionMotion(section.id, { delay: Number(e.target.value) })
                      }
                      className="w-full accent-sky-400"
                    />
                  </div>
                </div>

                {[activeEntranceMeta, activeInteractionMeta]
                  .filter(
                    (meta): meta is NonNullable<typeof meta> =>
                      Boolean(meta && meta.propSchema.length > 0)
                  )
                  .map((meta) => (
                    <div
                      key={meta.id}
                      className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-3"
                    >
                      <div className="text-[11px] font-semibold text-violet-300">
                        {meta.koreanLabel} 세부 속성
                      </div>
                      {meta.propSchema.map((prop) => {
                        const currVal =
                          section.motion.customProps[prop.key] ?? meta.defaultProps[prop.key];
                        if (prop.type === 'number') {
                          return (
                            <div key={prop.key}>
                              <div className="mb-1 flex justify-between text-[11px]">
                                <span className="text-slate-300">{prop.label}</span>
                                <span className="font-mono-code text-sky-300">
                                  {String(currVal)}
                                  {prop.unit ?? ''}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={prop.min}
                                max={prop.max}
                                step={prop.step}
                                value={Number(currVal)}
                                onChange={(e) =>
                                  void updateSectionMotion(section.id, {
                                    customProps: { [prop.key]: Number(e.target.value) },
                                  })
                                }
                                className="w-full accent-violet-500"
                              />
                            </div>
                          );
                        }
                        if (prop.type === 'boolean') {
                          return (
                            <div key={prop.key} className="flex items-center justify-between">
                              <span className="text-[11px] text-slate-300">{prop.label}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  void updateSectionMotion(section.id, {
                                    customProps: { [prop.key]: !Boolean(currVal) },
                                  })
                                }
                                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                  Boolean(currVal)
                                    ? 'bg-sky-500 text-slate-950'
                                    : 'bg-white/10 text-slate-400'
                                }`}
                              >
                                {Boolean(currVal) ? '켜짐' : '꺼짐'}
                              </button>
                            </div>
                          );
                        }
                        if (prop.type === 'select' && prop.options) {
                          return (
                            <div key={prop.key}>
                              <label className="mb-1 block text-[11px] text-slate-300">
                                {prop.label}
                              </label>
                              <select
                                value={String(currVal)}
                                onChange={(e) =>
                                  void updateSectionMotion(section.id, {
                                    customProps: { [prop.key]: e.target.value },
                                  })
                                }
                                className="w-full rounded border border-white/15 bg-slate-950 px-2 py-1 text-xs text-white"
                              >
                                {prop.options.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
