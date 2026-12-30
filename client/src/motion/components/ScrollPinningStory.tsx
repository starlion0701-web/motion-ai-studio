import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface ScrollPinningChapter {
  id: string;
  title: string;
  description: string;
  tag?: string;
}

export interface ScrollPinningStoryProps {
  chapters: ScrollPinningChapter[];
  accentColor?: string;
  secondaryColor?: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #16: Scroll Pinning
 * Pinned sticky visual stage synchronized with narrative chapters (click or scroll-focus).
 */
export const ScrollPinningStory: React.FC<ScrollPinningStoryProps> = ({
  chapters,
  accentColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  reducedMotion = false,
  className = '',
}) => {
  const safeChapters: ScrollPinningChapter[] =
    chapters.length > 0
      ? chapters
      : [
          { id: 'c1', tag: 'CHAPTER 01', title: '컨셉 분석 & 설계', description: 'AI가 사용자 컨셉과 브랜드 톤앤매너를 분석해 핵심 섹션 구조를 설계합니다.' },
          { id: 'c2', tag: 'CHAPTER 02', title: '모션 레지스트리 조합', description: '22종의 검증된 인터랙션 중 섹션 목적에 맞는 모션을 자동으로 바인딩합니다.' },
          { id: 'c3', tag: 'CHAPTER 03', title: '실시간 편집 & 배포', description: '비주얼 편집기에서 모든 요소와 타이밍을 조정하고 HTML로 즉시 내보냅니다.' },
        ];

  const [activeIdx, setActiveIdx] = useState(0);
  const active = safeChapters[activeIdx] ?? safeChapters[0];

  return (
    <div className={`grid grid-cols-1 gap-5 md:grid-cols-12 ${className}`}>
      {/* Pinned Visual Stage */}
      <div className="md:sticky md:top-16 md:col-span-6 md:self-start">
        <div
          className="relative flex h-60 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 p-6"
          style={{
            background: `radial-gradient(circle at ${25 + activeIdx * 22}% 30%, ${accentColor}55, transparent 58%),
                         radial-gradient(circle at 80% 75%, ${secondaryColor}45, transparent 55%),
                         #090b14`,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 text-[10px] text-sky-200">
              PINNED STAGE · 0{activeIdx + 1} / 0{safeChapters.length}
            </span>
            <div className="flex gap-1">
              {safeChapters.map((ch, idx) => (
                <span
                  key={ch.id}
                  className="h-1.5 rounded-full transition-all"
                  style={{
                    width: idx === activeIdx ? 20 : 6,
                    backgroundColor: idx === activeIdx ? secondaryColor : 'rgba(255,255,255,0.25)',
                  }}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <div className="font-mono-code text-[11px] text-violet-200">{active.tag ?? `STEP 0${activeIdx + 1}`}</div>
              <h4 className="font-display mt-1 text-xl font-bold text-white">{active.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200/85">{active.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Chapter List */}
      <div className="space-y-2.5 md:col-span-6">
        {safeChapters.map((ch, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={ch.id}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className={`w-full cursor-pointer rounded-xl border p-4 text-left transition-all ${
                isCurrent
                  ? 'border-violet-400/70 bg-violet-500/15'
                  : 'border-white/10 bg-black/30 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="font-mono-code text-[10px] text-sky-300">
                {ch.tag ?? `CHAPTER 0${idx + 1}`}
              </div>
              <div className="font-display mt-1 text-sm font-bold text-white">{ch.title}</div>
              <p className="mt-1 text-xs text-slate-300">{ch.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
