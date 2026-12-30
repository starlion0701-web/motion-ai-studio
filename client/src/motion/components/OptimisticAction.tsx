import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Check, RotateCcw, Loader2 } from 'lucide-react';

export interface OptimisticActionProps {
  label?: string;
  initialCount?: number;
  latencyMs?: number;
  simulateRollback?: boolean;
  accentColor?: string;
  reducedMotion?: boolean;
  onComplete?: (liked: boolean, rolledBack: boolean) => void;
  className?: string;
}

/**
 * Motion #6: Optimistic UI
 * Applies immediate UI state updates before async confirmation, with graceful rollback recovery.
 */
export const OptimisticAction: React.FC<OptimisticActionProps> = ({
  label = '인터랙션 추천',
  initialCount = 128,
  latencyMs = 550,
  simulateRollback = false,
  accentColor = '#8b5cf6',
  reducedMotion = false,
  onComplete,
  className = '',
}) => {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [phase, setPhase] = useState<'idle' | 'syncing' | 'confirmed' | 'rolled-back'>('idle');

  const handleTrigger = () => {
    if (phase === 'syncing') return;
    const prevLiked = liked;
    const prevCount = count;
    const nextLiked = !liked;
    const nextCount = nextLiked ? count + 1 : count - 1;

    // Immediate optimistic update
    setLiked(nextLiked);
    setCount(nextCount);
    setPhase('syncing');

    window.setTimeout(() => {
      if (simulateRollback) {
        setLiked(prevLiked);
        setCount(prevCount);
        setPhase('rolled-back');
        onComplete?.(prevLiked, true);
      } else {
        setPhase('confirmed');
        onComplete?.(nextLiked, false);
      }
      window.setTimeout(() => setPhase('idle'), 1500);
    }, latencyMs);
  };

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <motion.button
        type="button"
        onClick={handleTrigger}
        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        className="flex cursor-pointer items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-semibold text-white transition-colors"
        style={{
          borderColor: liked ? accentColor : 'rgba(255,255,255,0.16)',
          background: liked
            ? `linear-gradient(135deg, ${accentColor}cc, #38bdf8aa)`
            : 'rgba(255,255,255,0.05)',
        }}
      >
        <motion.span
          animate={
            liked && !reducedMotion
              ? { scale: [1, 1.38, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.3 }}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-white text-white' : 'text-slate-300'}`} />
        </motion.span>
        <span>{label}</span>
        <span className="font-mono-code rounded-full bg-black/35 px-2 py-0.5 text-[11px]">
          {count}
        </span>
      </motion.button>

      <div className="flex h-4 items-center gap-1.5 text-[11px]">
        {phase === 'syncing' && (
          <span className="flex items-center gap-1 text-sky-300">
            <Loader2 className="h-3 w-3 animate-spin" />
            즉시 반영됨 · 서버 동기화 중...
          </span>
        )}
        {phase === 'confirmed' && (
          <span className="flex items-center gap-1 text-emerald-300">
            <Check className="h-3 w-3" />
            서버 동기화 완료
          </span>
        )}
        {phase === 'rolled-back' && (
          <span className="flex items-center gap-1 text-amber-300">
            <RotateCcw className="h-3 w-3" />
            동기화 실패 시뮬레이션 · 이전 상태로 안전 복구됨
          </span>
        )}
      </div>
    </div>
  );
};
