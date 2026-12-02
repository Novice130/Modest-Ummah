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
 * Real catalogue photos, bright, no overlay. Copy left / photos right on
 * desktop; copy first on phones. One plum button, one quiet link.
 */
export default function Hero() {
  return (
    <section className="bg-secondary">
      <div className="container-custom grid md:grid-cols-[1.05fr_1fr] items-center gap-6 md:gap-10 py-8 md:py-14 lg:py-16">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary mb-3 md:mb-4">New season</p>
          <h1 className="font-heading text-[2.5rem] leading-[1.02] sm:text-5xl lg:text-6xl font-semibold text-balance mb-4">
            Modest pieces,
            <br />
            made to be noticed
          </h1>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6 md:mb-8 max-w-md">
            Abayas and statement jewellery for the modern Muslim woman.
          </p>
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
          <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-6 md:mt-8 text-sm font-medium text-muted-foreground">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <Check aria-hidden className="h-4 w-4 text-highlight" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4">
          <Link href="/shop/abayas" className="block" tabIndex={-1} aria-hidden>
            <Image
              src="/images/hero/abaya.jpg"
              alt=""
              width={720}
              height={900}
              priority
              sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
              className="w-full h-auto aspect-[4/5] object-cover rounded-2xl"
            />
          </Link>
          <Link href="/shop/necklace-sets" className="block mt-6 md:mt-10" tabIndex={-1} aria-hidden>
            <Image
              src="/images/hero/sapphire-set.jpg"
              alt=""
              width={720}
              height={900}
              sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
              className="w-full h-auto aspect-[4/5] object-cover rounded-2xl"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
