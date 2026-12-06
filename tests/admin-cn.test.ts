import { describe, expect, it } from 'vitest';
import { twMerge } from 'tailwind-merge';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { badgeVariants } from '@/components/ui/badge';

const has = (classes: string, token: string) => classes.split(/\s+/).includes(token);

/**
 * `admin:` classes are emitted after plain utilities, so they beat any plain
 * class an admin page passes in. Before the redesign tailwind-merge removed the
 * base class the caller overrode; cn must keep doing that for `admin:` classes.
 */
describe('cn: caller classes still override a component in the admin', () => {
  it('drops the admin colour when the caller sets its own colour', () => {
    const out = cn(badgeVariants({ variant: 'secondary' }), 'bg-green-100 text-green-800');
    expect(has(out, 'bg-green-100')).toBe(true);
    expect(out).not.toMatch(/admin:bg-/);
    expect(out).not.toMatch(/admin:text-/);
  });

  it('drops the admin hover colour when the caller sets a hover colour', () => {
    const out = cn(buttonVariants({ variant: 'ghost' }), 'hover:bg-red-50 hover:text-red-600');
    expect(out).not.toMatch(/admin:hover:bg-/);
    expect(out).not.toMatch(/admin:hover:text-/);
  });

  it('drops admin padding the caller partly overrides (pl-9 for a search icon)', () => {
    const out = cn('px-4 admin:px-3', 'pl-9');
    expect(has(out, 'pl-9')).toBe(true);
    expect(has(out, 'admin:px-3')).toBe(false);
  });

  it('drops an admin border when the caller removes the border', () => {
    expect(has(cn('border admin:border', 'border-0'), 'admin:border')).toBe(false);
  });

  it('keeps admin classes the caller does not touch', () => {
    const out = cn(buttonVariants({ variant: 'outline' }), 'w-full');
    expect(out).toMatch(/admin:rounded-md/);
    expect(out).toMatch(/admin:border-/);
  });

  it('changes nothing when there is no caller class', () => {
    for (const variant of ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'] as const) {
      for (const size of ['default', 'sm', 'lg', 'xl', 'icon'] as const) {
        const base = buttonVariants({ variant, size });
        expect(cn(base)).toBe(twMerge(base));
      }
    }
    for (const variant of ['default', 'secondary', 'destructive', 'outline', 'sale', 'navy', 'gold'] as const) {
      const base = badgeVariants({ variant });
      expect(cn(base)).toBe(twMerge(base));
    }
  });
});
