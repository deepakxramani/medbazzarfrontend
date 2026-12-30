import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CarouselProps {
  children: ReactNode;
  className?: string;
  scrollStep?: number;
  autoPlayMs?: number;
  showArrows?: boolean;
  ariaLabel?: string;
}

export function Carousel({
  children,
  className,
  scrollStep = 360,
  autoPlayMs,
  showArrows = true,
  ariaLabel = 'Scrollable items',
}: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const pausedRef = useRef(false);

  const updateControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateControls();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateControls, { passive: true });
    const ro = new ResizeObserver(updateControls);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateControls);
      ro.disconnect();
    };
  }, [updateControls, children]);

  const scrollByDir = useCallback(
    (dir: -1 | 1) => {
      const el = trackRef.current;
      if (!el) return;
      if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }
      if (dir === -1 && el.scrollLeft <= 4) {
        el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
        return;
      }
      el.scrollBy({ left: dir * scrollStep, behavior: 'smooth' });
    },
    [scrollStep],
  );

  useEffect(() => {
    if (!autoPlayMs) return;
    const id = window.setInterval(() => {
      if (!pausedRef.current) scrollByDir(1);
    }, autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayMs, scrollByDir]);

  return (
    <div
      className={cn('group relative', className)}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      aria-label={ariaLabel}
    >
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-hide py-2 px-1"
      >
        {children}
      </div>

      {showArrows && canPrev && (
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          aria-label="Previous"
          className="hidden sm:flex items-center justify-center absolute -left-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full border border-border bg-white/95 text-foreground shadow-lg transition-all hover:bg-primary hover:text-white hover:border-primary"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {showArrows && canNext && (
        <button
          type="button"
          onClick={() => scrollByDir(1)}
          aria-label="Next"
          className="hidden sm:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full border border-border bg-white/95 text-foreground shadow-lg transition-all hover:bg-primary hover:text-white hover:border-primary"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
