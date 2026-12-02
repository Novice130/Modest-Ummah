import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

// next/image needs the Next runtime config; a plain <img> is enough here.
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: ({ priority: _p, fill: _f, ...props }: Record<string, unknown>) => <img {...(props as object)} />,
}));

import Hero from '@/components/home/hero';

const html = renderToStaticMarkup(<Hero />);

describe('home hero', () => {
  it('speaks to the audience with the agreed copy', () => {
    expect(html).toContain('New season');
    expect(html).toMatch(/Modest pieces,(<br\/>|\s)+made to be noticed/);
    expect(html).toContain('Abayas and statement jewellery for the modern Muslim woman.');
  });

  it('has one primary action to abayas and a quiet link to jewellery', () => {
    expect(html).toMatch(/href="\/shop\/abayas"[^>]*>[^<]*Shop abayas/);
    expect(html).toContain('href="/shop/jewellery"');
    // Exactly one filled plum element (ignores hover:bg-primary-hover).
    expect(html.match(/(?<![\w:-])bg-primary(?![\w-])/g)).toHaveLength(1);
  });

  it('states the three promises from the shared constants', () => {
    expect(html).toContain('Free shipping over $75');
    expect(html).toContain('30-day returns');
    expect(html).toContain('Secure checkout');
  });

  it('shows real product photos without a dark overlay or unsold categories', () => {
    expect(html).toContain('/images/hero/abaya.jpg');
    expect(html).toContain('/images/hero/sapphire-set.jpg');
    expect(html).not.toContain('bg-gradient');
    expect(html).not.toMatch(/thobe|hijab/i);
  });
});
