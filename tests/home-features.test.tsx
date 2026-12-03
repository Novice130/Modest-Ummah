import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Features from '@/components/home/features';

const html = renderToStaticMarkup(<Features />);

describe('home promise strip', () => {
  it('makes the support address a tappable email link', () => {
    expect(html).toMatch(/<a [^>]*href="mailto:support@modestummah\.com"/);
  });

  // On a 375 px phone the two-column grid cell is ~150 px wide and the
  // address is one ~190 px word: without a break point it pushed the page
  // 2 px sideways.
  it('lets the address wrap after the @ instead of widening the page', () => {
    expect(html).toContain('support@<wbr/>modestummah.com');
    const items = html.match(/<li [^>]*>/g) ?? [];
    expect(items).toHaveLength(4);
    for (const li of items) expect(li).toMatch(/\bmin-w-0\b/);
  });
});
