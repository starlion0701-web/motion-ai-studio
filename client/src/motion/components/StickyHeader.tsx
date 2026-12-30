import React, { useEffect, useRef, useState } from 'react';

export interface StickyHeaderProps {
  title: string;
  accentColor?: string;
  backgroundColor?: string;
  blurStrength?: number;
  compactOnScroll?: boolean;
  navItems?: { id: string; label: string }[];
  onNavClick?: (id: string) => void;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #3: Sticky Header
 * Glassmorphic sticky navigation that dynamically elevates blur and compresses height on scroll.
 */
export const StickyHeader: React.FC<StickyHeaderProps> = ({
  title,
  accentColor = '#8b5cf6',
  backgroundColor = '#06070c',
  blurStrength = 16,
  compactOnScroll = true,
  navItems = [],
  onNavClick,
  reducedMotion = false,
  className = '',
}) => {
  const headerRef = useRef<HTMLElement | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || !compactOnScroll) return;

    let scrollHost: HTMLElement | Window = window;
    let curr = header.parentElement;
    while (curr) {
      const style = window.getComputedStyle(curr);
      if (/(auto|scroll)/.test(style.overflowY)) {
        scrollHost = curr;
        break;
      }
      curr = curr.parentElement;
    }

    const onScroll = () => {
      const top = scrollHost === window ? window.scrollY : (scrollHost as HTMLElement).scrollTop;
      setScrolled(top > 28);
    };

    scrollHost.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => scrollHost.removeEventListener('scroll', onScroll);
  }, [compactOnScroll]);

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-30 flex items-center justify-between border-b px-6 ${
        reducedMotion ? '' : 'transition-all duration-300'
      } ${scrolled ? 'py-2.5 shadow-lg shadow-black/40' : 'py-4'} ${className}`}
      style={{
        backgroundColor: scrolled ? `${backgroundColor}e6` : `${backgroundColor}99`,
        borderColor: scrolled ? `${accentColor}45` : 'rgba(255,255,255,0.08)',
        backdropFilter: `blur(${scrolled ? blurStrength : Math.max(6, blurStrength / 2)}px)`,
        WebkitBackdropFilter: `blur(${scrolled ? blurStrength : Math.max(6, blurStrength / 2)}px)`,
      }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{
            backgroundColor: accentColor,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
        <span className="font-display text-sm font-bold tracking-wider text-white">{title}</span>
        {scrolled && (
          <span className="font-mono-code hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] text-sky-300 sm:inline">
            STICKY
          </span>
        )}
      </div>

      {navItems.length > 0 && (
        <nav className="flex items-center gap-4 text-xs text-slate-300">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavClick?.(item.id)}
              className="cursor-pointer transition-colors hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
