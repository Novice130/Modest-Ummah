import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * The square monogram on its own cream tile (never circle-cropped) with the
 * wordmark beside it. The wordmark shrinks on small phones but stays.
 */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Modest Ummah home"
      className={cn('flex items-center gap-2.5 sm:gap-3 rounded-lg', className)}
    >
      <Image
        src="/images/logo-square.png"
        alt=""
        width={104}
        height={104}
        priority
        className="h-11 w-11 sm:h-[52px] sm:w-[52px] rounded-lg ring-1 ring-black/5 shrink-0"
      />
      <span className="font-heading font-semibold uppercase whitespace-nowrap tracking-[0.12em] text-[15px] min-[380px]:text-[17px] sm:text-[22px] text-foreground leading-none">
        Modest Ummah
      </span>
    </Link>
  );
}
