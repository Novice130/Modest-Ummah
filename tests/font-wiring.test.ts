import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const layout = readFileSync(path.join(root, 'app/layout.tsx'), 'utf8');
const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8');

/**
 * Tailwind emits @theme variables on :root. `--font-heading: var(--font-cormorant)`
 * only resolves if next/font's `--font-cormorant` is defined on <html> too:
 * a variable set on <body> is invisible to :root, and every page then falls
 * back to the system font.
 */
describe('fonts', () => {
  it('next/font variables sit on <html>, where the theme variables resolve', () => {
    const html = layout.match(/<html[^>]*>/)?.[0] ?? '';
    expect(html).toContain('cormorant.variable');
    expect(html).toContain('dmSans.variable');
    expect(layout.match(/<body[^>]*>/)?.[0] ?? '').not.toMatch(/\.variable/);
  });

  it('admin keeps the system sans it shows in production, with no extra font downloads', () => {
    expect(layout).not.toMatch(/Poppins|Inter\b/);
    expect(css).not.toMatch(/--font-(poppins|inter)/);
  });
});
