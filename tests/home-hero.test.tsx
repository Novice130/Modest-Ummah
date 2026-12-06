import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

// next/image needs the Next runtime config; a plain <img> is enough here.
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: ({ priority: _p, fill: _f, placeholder, blurDataURL, ...props }: Record<string, unknown>) => (
    <img data-placeholder={placeholder as string} data-blur={blurDataURL ? 'set' : undefined} {...(props as object)} />
  ),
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

  it('sets one decorative photo behind the copy, on a light scrim, never a dark overlay', () => {
    const images = html.match(/<img[^>]*>/g) ?? [];
    expect(images).toHaveLength(1);
    expect(images[0]).toContain('src="/images/hero-bg.jpg"');
    expect(images[0]).toContain('alt=""');
    expect(images[0]).toMatch(/object-cover/);
    // The scrim fades from the page colour, so text keeps its contrast in
    // light and dark themes without darkening the photo.
    expect(html).toMatch(/from-background/);
    expect(html).not.toMatch(/(bg|from|via|to)-black/);
    expect(html).not.toMatch(/thobe|hijab/i);
  });

  it('keeps the headline as the only h1, above the photo in reading order', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('Shop abayas'));
  });

  it('shows a blurred preview at once while the photo loads', () => {
    const img = html.match(/<img[^>]*>/)![0];
    expect(img).toContain('data-placeholder="blur"');
    expect(img).toContain('data-blur="set"');
  });
});

/** Width and height from a JPEG's start-of-frame marker. */
function jpegSize(file: string): { width: number; height: number } {
  const b = readFileSync(file);
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error('no SOF marker');
}

describe('hero photo file', () => {
  // The image optimiser resizes the original on each first request per width;
  // a 3840 px original took 4 s on staging. 1800 px covers a 3x phone (the
  // photo is ~480 css px wide there) and a 2x desktop (58% of 1440 px).
  it('is no larger than the page needs', () => {
    const { width } = jpegSize(path.resolve(__dirname, '../public/images/hero-bg.jpg'));
    expect(width).toBeLessThanOrEqual(1800);
    expect(width).toBeGreaterThanOrEqual(1600);
  });
});

