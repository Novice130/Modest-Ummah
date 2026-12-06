import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/** Serif section title with an optional quiet "View all" link on the right. */
export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = 'View all',
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6 md:mb-8">
      <div>
        <h2 className="font-heading text-3xl md:text-4xl">{title}</h2>
        {subtitle && <p className="text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 inline-flex items-center gap-1 min-h-11 text-sm font-bold text-primary hover:underline underline-offset-4"
        >
          {linkLabel} <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
