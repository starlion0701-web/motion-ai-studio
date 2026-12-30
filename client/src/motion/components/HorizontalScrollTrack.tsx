import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface HorizontalScrollItem {
  id: string;
  title: string;
  description: string;
  tag?: string;
  metric?: string;
}

export interface HorizontalScrollTrackProps {
  items: HorizontalScrollItem[];
  speed?: number;
  accentColor?: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #15: Horizontal Scroll
 * Interactive horizontal gallery strip with wheel-to-horizontal translation, buttons, and progress bar.
 */
export const HorizontalScrollTrack: React.FC<HorizontalScrollTrackProps> = ({
  items,
  speed = 1.2,
  accentColor = '#38bdf8',
  reducedMotion = false,
  className = '',
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  const safeItems: HorizontalScrollItem[] =
    items.length > 0
      ? items
      : [
          { id: 'hs-1', title: '01 · 공간 인터랙션', description: '가로 필름스트립으로 몰입도 높은 스토리텔링 구성', tag: 'SCENE 01' },
          { id: 'hs-2', title: '02 · 리퀴드 셰이더', description: '실시간 WebGL 오로라와 포인터 반응 레이어', tag: 'SCENE 02' },
          { id: 'hs-3', title: '03 · 물리 마이크로 UI', description: '마그네틱 버튼과 탄성 드래그 피드백', tag: 'SCENE 03' },
          { id: 'hs-4', title: '04 · AI 디자인 컴파일', description: '검증된 JSON 스키마 기반 실시간 렌더링', tag: 'SCENE 04' },
        ];

  const updateProgress = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setProgress(Math.min(100, Math.max(0, (el.scrollLeft / max) * 100)));
  };

  const scrollByAmount = (delta: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: delta,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${Math.max(15, progress)}%`,
              backgroundColor: accentColor,
            }}
          />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollByAmount(-280)}
            aria-label="왼쪽으로 스크롤"
            className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.05] p-1.5 text-slate-200 hover:bg-white/15"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(280)}
            aria-label="오른쪽으로 스크롤"
            className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.05] p-1.5 text-slate-200 hover:bg-white/15"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onScroll={updateProgress}
        onWheel={(e) => {
          const el = scrollerRef.current;
          if (!el) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            const canScrollRight = el.scrollLeft < el.scrollWidth - el.clientWidth - 2;
            const canScrollLeft = el.scrollLeft > 2;
            if ((e.deltaY > 0 && canScrollRight) || (e.deltaY < 0 && canScrollLeft)) {
              e.preventDefault();
              el.scrollLeft += e.deltaY * speed;
            }
          }
        }}
        data-cursor-label="SCROLL →"
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {safeItems.map((item) => (
          <div
            key={item.id}
            className="w-64 shrink-0 snap-start rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-md transition-colors hover:border-sky-400/50"
          >
            {item.tag && (
              <span
                className="font-mono-code text-[10px] font-semibold tracking-widest uppercase"
                style={{ color: accentColor }}
              >
                {item.tag}
              </span>
            )}
            <h4 className="font-display mt-2 text-base font-bold text-white">{item.title}</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
