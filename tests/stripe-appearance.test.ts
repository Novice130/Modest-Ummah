import { describe, expect, it } from 'vitest';
import { stripeAppearance } from '@/lib/stripe-appearance';
import { contrastRatio } from './helpers/contrast';

/** The card form is Stripe's iframe: it must follow the site theme itself. */
describe('stripeAppearance', () => {
  it('light: Stripe theme with the plum accent', () => {
    expect(stripeAppearance(false)).toEqual({
      theme: 'stripe',
      variables: { colorPrimary: '#5A2346', borderRadius: '12px' },
    });
  });

  it('dark: night theme (light labels) with the rose gold accent', () => {
    const a = stripeAppearance(true);
    expect(a.theme).toBe('night');
    expect(a.variables.colorPrimary).toBe('#E2B39A');
    expect(contrastRatio(a.variables.colorPrimary, '#221720')).toBeGreaterThanOrEqual(3);
  });
});
