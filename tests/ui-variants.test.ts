import { describe, expect, it } from 'vitest';
import { buttonVariants } from '@/components/ui/button';
import { badgeVariants } from '@/components/ui/badge';

describe('button variants', () => {
  it('primary is a plum pill on the storefront and the old navy button in admin', () => {
    const primary = buttonVariants();
    expect(primary).toContain('bg-primary');
    expect(primary).toContain('text-primary-foreground');
    expect(primary).toContain('hover:bg-primary-hover');
    expect(primary).toContain('rounded-full');
    expect(primary).toContain('admin:bg-navy-900');
    expect(primary).toContain('admin:rounded-md');
  });

  it('large size meets the 48px primary-action height', () => {
    expect(buttonVariants({ size: 'lg' })).toContain('h-12');
  });

  it('secondary styles keep their old admin classes', () => {
    expect(buttonVariants({ variant: 'outline' })).toContain('admin:border-sage-300');
    expect(buttonVariants({ variant: 'ghost' })).toContain('admin:hover:bg-sage-50');
    expect(buttonVariants({ variant: 'secondary' })).toContain('admin:bg-rose-300');
    expect(buttonVariants({ variant: 'link' })).toContain('admin:text-sage-600');
  });

  it('every variant shows the focus ring', () => {
    for (const variant of ['default', 'outline', 'secondary', 'ghost', 'link', 'destructive'] as const) {
      expect(buttonVariants({ variant })).toMatch(/focus-visible:ring-ring/);
    }
  });
});

describe('badge variants', () => {
  it('sale badge is plum, default keeps the admin look', () => {
    expect(badgeVariants({ variant: 'sale' })).toContain('bg-primary');
    expect(badgeVariants({ variant: 'success' })).toContain('bg-success');
    expect(badgeVariants()).toContain('admin:bg-sage-300');
  });
});
