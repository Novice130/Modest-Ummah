'use client';

import { useEffect, useState, type RefObject } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * True while the element is on screen. Starts true so the sticky bar does not
 * flash in before the observer reports.
 */
export function useInViewport(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Phone-only bottom bar that keeps the product page's primary action in reach
 * once the main button scrolls away. Presentational: the page decides when it
 * is visible and what the button does.
 */
export function StickyAddToBag({
  visible,
  price,
  label,
  disabled,
  onAdd,
}: {
  visible: boolean;
  price: string;
  label: string;
  disabled: boolean;
  onAdd: () => void;
}) {
  return (
    <div
      data-sticky-bar
      aria-hidden={!visible}
      className={cn(
        'md:hidden fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur-sm',
        'px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]',
        'transition-transform duration-200 motion-reduce:transition-none',
        visible ? 'translate-y-0' : 'translate-y-full'
      )}
    >
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold shrink-0">{price}</span>
        <Button
          type="button"
          size="lg"
          className="flex-1"
          onClick={onAdd}
          disabled={disabled}
          tabIndex={visible ? undefined : -1}
        >
          <ShoppingBag aria-hidden />
          {label}
        </Button>
      </div>
    </div>
  );
}
