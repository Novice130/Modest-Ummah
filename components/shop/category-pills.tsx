'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { CategoryNode } from '@/types';

interface CategoryPillsProps {
  categories: CategoryNode[];
  activeSlug?: string;
  className?: string;
}

export function CategoryPills({
  categories,
  activeSlug,
  className,
}: CategoryPillsProps) {
  const isAll = !activeSlug;

  return (
    <div className={cn('relative w-full overflow-hidden', className)}>
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-2 px-1">
        {/* 'All' Pill */}
        <Link
          href="/shop"
          aria-current={isAll ? 'page' : undefined}
          className={cn(
            'inline-flex items-center justify-center whitespace-nowrap px-4 h-11 rounded-full text-sm font-medium transition-colors duration-200 shrink-0',
            isAll
              ? 'bg-primary text-primary-foreground border border-primary'
              : 'bg-card text-foreground border border-input/50 hover:bg-secondary'
          )}
        >
          All
        </Link>

        {/* Dynamic Category Pills */}
        {categories.map((cat) => {
          const isSelected = activeSlug === cat.slug;
          return (
            <Link
              key={cat.id}
              href={`/shop/${cat.slug}`}
              className={cn(
                'inline-flex items-center justify-center whitespace-nowrap px-4 h-11 rounded-full text-sm font-medium transition-colors duration-200 shrink-0',
                isSelected
                  ? 'bg-primary text-primary-foreground border border-primary'
                  : 'bg-card text-foreground border border-input/50 hover:bg-secondary'
              )}
            >
              {cat.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryPills;
