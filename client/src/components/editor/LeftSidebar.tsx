import React, { useRef, useState } from 'react';
import {
  Layers,
  FileText,
  Image as ImageIcon,
  Plus,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Trash2,
  Upload,
  Check,
  Sparkles,
  GripVertical,
} from 'lucide-react';
import type { SectionType } from '../../types/designSchema';
import { MOTION_REGISTRY } from '../../motion/registry';
import { useStudioStore } from '../../store/useStudioStore';

const ADDABLE_SECTIONS: { type: SectionType; label: string }[] = [
  { type: 'hero', label: '히어로 셰이더' },
  { type: 'scene3d', label: '실시간 3D 모델' },
  { type: 'features', label: '3D 기능 카드' },
  { type: 'pricing', label: '요금제 (월/연)' },
  { type: 'faq', label: 'FAQ 아코디언' },
  { type: 'contact', label: '문의 · 예약 폼' },
  { type: 'showcase', label: '미디어 쇼케이스' },
  { type: 'marquee', label: '무한 키워드 배너' },
  { type: 'stats', label: '핵심 성과 지표' },
  { type: 'gallery', label: '가로 갤러리' },
  { type: 'cta', label: '컨페티 CTA' },
];

const SECTION_TYPE_KO: Record<SectionType, string> = {
  hero: '히어로',
  features: '기능',
  showcase: '쇼케이스',
  marquee: '마키',
  stats: '지표',
  gallery: '갤러리',
  pricing: '요금제',
  faq: 'FAQ',
  contact: '문의폼',
  scene3d: '3D 모델',
  cta: 'CTA',
};

export const LeftSidebar: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const activePageId = useStudioStore((s) => s.activePageId);
  const selectedSectionId = useStudioStore((s) => s.selectedSectionId);
  const assetDataMap = useStudioStore((s) => s.assetDataMap);

  const selectPage = useStudioStore((s) => s.selectPage);
  const addPage = useStudioStore((s) => s.addPage);
  const selectSection = useStudioStore((s) => s.selectSection);
  const addSection = useStudioStore((s) => s.addSection);
  const updateSection = useStudioStore((s) => s.updateSection);
  const moveSection = useStudioStore((s) => s.moveSection);
  const reorderSection = useStudioStore((s) => s.reorderSection);
  const deleteSection = useStudioStore((s) => s.deleteSection);
  const uploadAssetToActiveProject = useStudioStore((s) => s.uploadAssetToActiveProject);
  const removeAssetFromActiveProject = useStudioStore((s) => s.removeAssetFromActiveProject);
  const assignAssetToSection = useStudioStore((s) => s.assignAssetToSection);

  const [tab, setTab] = useState<'structure' | 'layers' | 'assets'>('structure');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [addingPage, setAddingPage] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  if (!activeProject) return null;

  const activePage =
    activeProject.design.pages.find((p) => p.id === activePageId) ??
    activeProject.design.pages[0];
  const selectedSection = activePage?.sections.find((s) => s.id === selectedSectionId) ?? null;

  return (
    <aside className="glass-panel flex h-full w-64 shrink-0 flex-col border-r border-white/10 lg:w-72">
      {/* 상단 탭 */}
      <div className="grid grid-cols-3 border-b border-white/10 p-1.5">
        {[
          { id: 'structure', label: '페이지·섹션', icon: <FileText className="h-3.5 w-3.5" /> },
          { id: 'layers', label: '레이어', icon: <Layers className="h-3.5 w-3.5" /> },
          { id: 'assets', label: `파일 (${activeProject.assets.length})`, icon: <ImageIcon className="h-3.5 w-3.5" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'structure' | 'layers' | 'assets')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
              tab === item.id
                ? 'bg-violet-600/80 text-white'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </button>
        ))}
      </div>

      {/* 본문 */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'structure' && (
          <div className="space-y-5">
            {/* 페이지 목록 */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">
                  페이지 ({activeProject.design.pages.length})
                </span>
                <button
                  type="button"
                  onClick={() => setAddingPage((v) => !v)}
                  className="flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-sky-300 hover:bg-sky-500/15"
                >
                  <Plus className="h-3 w-3" />
                  페이지 추가
                </button>
              </div>

              {addingPage && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPageName.trim()) return;
                    void addPage(newPageName.trim());
                    setNewPageName('');
                    setAddingPage(false);
                  }}
                  className="mb-2 flex gap-1.5"
                >
                  <input
                    type="text"
                    value={newPageName}
                    onChange={(e) => setNewPageName(e.target.value)}
                    placeholder="예: 소개, 요금제, 문의"
                    className="flex-1 rounded-lg border border-white/15 bg-black/45 px-2.5 py-1 text-xs text-white focus:border-violet-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-violet-600 px-2.5 py-1 text-xs font-medium text-white"
                  >
                    추가
                  </button>
                </form>
              )}

              <div className="space-y-1">
                {activeProject.design.pages.map((pg) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => selectPage(pg.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      pg.id === activePage?.id
                        ? 'border border-violet-500/40 bg-violet-500/15 text-white'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate font-medium">{pg.name}</span>
                    <span className="font-mono-code text-[10px] text-slate-400">{pg.slug}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 섹션 목록 (드래그 앤 드롭 정렬 지원) */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400">
                  섹션 ({activePage?.sections.length ?? 0}) · 드래그 정렬
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddMenu((v) => !v)}
                  className="flex cursor-pointer items-center gap-1 rounded-md bg-violet-600/80 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-violet-500"
                >
                  <Plus className="h-3 w-3" />
                  섹션 추가
                </button>
              </div>

              {showAddMenu && (
                <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl border border-violet-500/30 bg-black/50 p-2">
                  {ADDABLE_SECTIONS.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => {
                        void addSection(item.type);
                        setShowAddMenu(false);
                      }}
                      className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-left text-[11px] text-slate-200 transition-colors hover:border-violet-400 hover:bg-violet-500/20"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                {(activePage?.sections ?? []).map((sec, idx) => {
                  const selected = sec.id === selectedSectionId;
                  const isDropTarget = dragOverId === sec.id && draggedId !== sec.id;
                  const entranceLabel = MOTION_REGISTRY[sec.motion.entrance]?.koreanLabel ?? sec.motion.entrance;

                  return (
                    <div
                      key={sec.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(sec.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverId(sec.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === sec.id) setDragOverId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedId && draggedId !== sec.id) {
                          void reorderSection(draggedId, sec.id);
                        }
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onClick={() => selectSection(sec.id)}
                      className={`group cursor-pointer rounded-xl border p-2.5 transition-all ${
                        isDropTarget
                          ? 'border-sky-400 bg-sky-500/15 ring-1 ring-sky-400'
                          : selected
                            ? 'border-violet-400/70 bg-violet-500/15 shadow-sm'
                            : 'border-white/8 bg-black/25 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex min-w-0 items-start gap-1.5">
                          <GripVertical
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-grab text-slate-500 hover:text-slate-300"
                            aria-label="드래그해 순서 변경"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="shrink-0 whitespace-nowrap rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-sky-300">
                                {SECTION_TYPE_KO[sec.type]}
                              </span>
                              <span
                                className={`truncate text-xs font-medium ${
                                  sec.visible ? 'text-white' : 'text-slate-500 line-through'
                                }`}
                              >
                                {sec.name}
                              </span>
                            </div>
                            <div className="mt-1 truncate text-[10px] text-slate-400">
                              {entranceLabel}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex shrink-0 items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            title="위로 이동"
                            disabled={idx === 0}
                            onClick={() => void moveSection(sec.id, 'up')}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-25"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            title="아래로 이동"
                            disabled={idx === (activePage?.sections.length ?? 1) - 1}
                            onClick={() => void moveSection(sec.id, 'down')}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-25"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            title={sec.visible ? '섹션 숨기기' : '섹션 표시'}
                            onClick={() =>
                              void updateSection(sec.id, (s) => ({ ...s, visible: !s.visible }))
                            }
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            {sec.visible ? (
                              <Eye className="h-3 w-3" />
                            ) : (
                              <EyeOff className="h-3 w-3 text-amber-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            title="섹션 삭제"
                            onClick={() => void deleteSection(sec.id)}
                            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'layers' && (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold text-slate-400">선택된 섹션 레이어 구조</div>
            {!selectedSection ? (
              <p className="text-xs text-slate-400">섹션을 선택하면 내부 레이어 구조가 표시됩니다.</p>
            ) : (
              <div className="space-y-2 rounded-xl border border-white/10 bg-black/35 p-3 text-xs">
                <div className="flex items-center gap-2 font-semibold text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{selectedSection.name}</span>
                </div>
                <div className="ml-3 space-y-1.5 border-l border-white/10 pl-3 text-[11px] text-slate-300">
                  <div className="flex justify-between gap-2">
                    <span>배경 효과</span>
                    <span className="truncate text-sky-300">
                      {selectedSection.motion.backgroundEffect === 'none'
                        ? '없음'
                        : MOTION_REGISTRY[selectedSection.motion.backgroundEffect]?.koreanLabel}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>등장 모션</span>
                    <span className="truncate text-violet-300">
                      {MOTION_REGISTRY[selectedSection.motion.entrance]?.koreanLabel}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>상단 배지</span>
                    <span className="max-w-[110px] truncate text-slate-400">
                      {selectedSection.eyebrow}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>메인 제목</span>
                    <span className="max-w-[110px] truncate text-slate-200">
                      {selectedSection.headline}
                    </span>
                  </div>
                  {selectedSection.ctaLabel && (
                    <div className="flex justify-between gap-2">
                      <span>주요 버튼</span>
                      <span className="truncate text-emerald-300">{selectedSection.ctaLabel}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span>연결 미디어</span>
                    <span className="text-amber-300">
                      {selectedSection.assetId ? '연결됨' : '미연결'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>하위 카드</span>
                    <span className="text-slate-300">{selectedSection.items.length}개</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'assets' && (
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,.glb,.gltf"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                for (const file of files) {
                  void uploadAssetToActiveProject(file, 'hero');
                }
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-violet-400/50 bg-violet-500/10 py-2.5 text-xs font-semibold text-violet-100 transition-colors hover:bg-violet-500/20"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>이미지 · 영상 · 3D(.glb) 업로드</span>
            </button>

            {activeProject.assets.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-black/30 p-4 text-center text-xs text-slate-400">
                업로드된 파일이 없습니다. 위 버튼을 눌러 이미지나 영상을 업로드하고 선택한 섹션에 바로 연결해 보세요.
              </p>
            ) : (
              <div className="space-y-2.5">
                {activeProject.assets.map((asset) => {
                  const dataUrl = assetDataMap[asset.id];
                  const isBound = selectedSection?.assetId === asset.id;
                  return (
                    <div
                      key={asset.id}
                      className={`rounded-xl border p-2 ${
                        isBound
                          ? 'border-sky-400/70 bg-sky-500/10'
                          : 'border-white/10 bg-black/35'
                      }`}
                    >
                      <div className="h-24 w-full overflow-hidden rounded-lg bg-slate-950">
                        {dataUrl ? (
                          asset.kind === 'video' ? (
                            <video src={dataUrl} muted className="h-full w-full object-cover" />
                          ) : (
                            <img
                              src={dataUrl}
                              alt={asset.name}
                              className="h-full w-full object-cover"
                            />
                          )
                        ) : (
                          <div className="flex h-full items-center justify-center text-[10px] text-slate-500">
                            불러오는 중...
                          </div>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1">
                        <span className="truncate text-[11px] font-medium text-slate-200">
                          {asset.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => void removeAssetFromActiveProject(asset.id)}
                          title="파일 삭제"
                          className="cursor-pointer rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      {selectedSection && (
                        <button
                          type="button"
                          onClick={() =>
                            void assignAssetToSection(
                              selectedSection.id,
                              isBound ? undefined : asset.id
                            )
                          }
                          className={`mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                            isBound
                              ? 'bg-sky-500/25 text-sky-200 hover:bg-sky-500/35'
                              : 'bg-white/10 text-white hover:bg-violet-600'
                          }`}
                        >
                          {isBound && <Check className="h-3 w-3" />}
                          <span>
                            {isBound ? '현재 섹션에 적용됨 (해제)' : '선택 섹션에 적용'}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
