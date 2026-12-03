import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FREE_SHIPPING_THRESHOLD, RETURN_WINDOW_DAYS } from '@/lib/store-policy';

const TRUST_POINTS = [
  `Free shipping over $${FREE_SHIPPING_THRESHOLD}`,
  `${RETURN_WINDOW_DAYS}-day returns`,
  'Secure checkout',
];

/**
 * Full-bleed photo behind the copy. A scrim in the page colour (not a dark
 * overlay) keeps the text readable in both themes: top and bottom on phones,
 * the left side from tablet up. There the portrait photo takes the right
 * part and fades into the band, so the figure shows head to knee beside the
 * copy instead of a cropped close-up. One plum button, one quiet link.
 */
export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-secondary">
      <div aria-hidden className="absolute inset-y-0 left-0 -z-10 w-full md:left-auto md:right-0 md:w-[58%] md:mask-l-from-60%">
        <Image
          src="/images/hero-bg.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 58vw, 100vw"
          className="object-cover object-[70%_50%] md:object-[50%_52%] dark:brightness-75"
        />
      </div>
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-3/5 bg-linear-to-b from-background/90 via-background/60 to-transparent md:hidden" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-background/95 via-background/75 to-transparent md:hidden" />
      <div aria-hidden className="absolute inset-y-0 left-0 -z-10 hidden w-2/3 bg-linear-to-r from-background/90 via-background/60 to-transparent md:block" />

      <div className="container-custom flex min-h-[min(85svh,44rem)] flex-col justify-between gap-10 py-8 md:min-h-[34rem] md:justify-center md:gap-8 md:py-14 lg:min-h-[38rem] lg:py-16">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary mb-3 md:mb-4">New season</p>
          <h1 className="font-heading text-[2.5rem] leading-[1.02] sm:text-5xl lg:text-6xl font-semibold text-balance mb-4">
            Modest pieces,
            <br />
            made to be noticed
          </h1>
          <p className="text-base md:text-lg text-foreground/80 leading-relaxed max-w-md">
            Abayas and statement jewellery for the modern Muslim woman.
          </p>
        </div>

        <div className="max-w-xl">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <Button size="lg" asChild className="w-full sm:w-auto shadow-[0_8px_20px_-8px_hsl(var(--primary))]">
              <Link href="/shop/abayas">
                Shop abayas <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Link
              href="/shop/jewellery"
              className="self-center sm:self-auto inline-flex items-center min-h-11 text-[15px] font-medium text-foreground underline underline-offset-4 decoration-1 hover:text-primary"
            >
              Browse jewellery
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-6 text-sm font-medium text-foreground/80">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <Check aria-hidden className="h-4 w-4 text-highlight" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
