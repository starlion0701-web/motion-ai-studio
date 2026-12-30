import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';

export function useLenisScroll(
  wrapperRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  reducedMotion: boolean
) {
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !enabled || reducedMotion) return;
    const content = wrapper.firstElementChild as HTMLElement | null;
    if (!content) return;

    let rafId = 0;
    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.05,
      smoothWheel: true,
      gestureOrientation: 'vertical',
      wheelMultiplier: 0.95,
    });

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [wrapperRef, enabled, reducedMotion]);
}
