/**
 * Look of Stripe's Payment Element (an iframe: it cannot read the site's CSS).
 * Appearance only; the payment flow is untouched.
 */
export function stripeAppearance(dark: boolean) {
  return dark
    ? { theme: 'night' as const, variables: { colorPrimary: '#E2B39A', borderRadius: '12px' } }
    : { theme: 'stripe' as const, variables: { colorPrimary: '#5A2346', borderRadius: '12px' } };
}
