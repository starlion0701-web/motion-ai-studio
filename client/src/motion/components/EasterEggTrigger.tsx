import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap } from 'lucide-react';

export interface EasterEggTriggerProps {
  secretWord?: string;
  tapCountToUnlock?: number;
  reducedMotion?: boolean;
  onUnlock?: () => void;
  className?: string;
}

/**
 * Motion #10: Easter Egg
 * Unlocks a hidden neon overdrive mode via secret keyboard sequence or rapid multi-tap.
 */
export const EasterEggTrigger: React.FC<EasterEggTriggerProps> = ({
  secretWord = 'motion',
  tapCountToUnlock = 3,
  reducedMotion = false,
  onUnlock,
  className = '',
}) => {
  const [taps, setTaps] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const bufferRef = useRef('');

  useEffect(() => {
    const target = secretWord.toLowerCase();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.length !== 1) return;
      bufferRef.current = (bufferRef.current + e.key.toLowerCase()).slice(-target.length);
      if (bufferRef.current === target) {
        setUnlocked(true);
        onUnlock?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [secretWord, onUnlock]);

  const handleTap = () => {
    const next = taps + 1;
    if (next >= tapCountToUnlock) {
      setTaps(0);
      setUnlocked((prev) => {
        const nextVal = !prev;
        if (nextVal) onUnlock?.();
        return nextVal;
      });
    } else {
      setTaps(next);
    }
  };

  return (
    <div className={`relative flex flex-col items-center gap-3 ${className}`}>
      <motion.button
        type="button"
        onClick={handleTap}
        whileTap={reducedMotion ? undefined : { scale: 0.92, rotate: -3 }}
        className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-5 py-3 text-xs font-bold transition-all ${
          unlocked
            ? 'border-fuchsia-400 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-500 text-white shadow-[0_0_32px_rgba(192,132,252,0.65)]'
            : 'border-white/15 bg-white/[0.05] text-slate-200 hover:border-violet-400/60'
        }`}
      >
        {unlocked ? <Zap className="h-4 w-4" /> : <Sparkles className="h-4 w-4 text-violet-400" />}
        <span>
          {unlocked
            ? '히든 하이퍼 네온 모드 활성화됨! (다시 클릭해 해제)'
            : `시크릿 배지 ${tapCountToUnlock - taps}번 더 클릭 또는 키보드 "${secretWord}" 입력`}
        </span>
      </motion.button>

      <AnimatePresence>
        {unlocked && (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-4 py-2 text-center text-xs text-fuchsia-100"
          >
            이스터 에그 해제 완료! 브랜드 사이트에 숨겨진 VIP 이벤트·쿠폰·시네마틱 테마를 배치할 수 있습니다.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
