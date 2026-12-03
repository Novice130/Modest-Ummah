import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, hslTripleToHex } from './helpers/contrast';

const css = readFileSync(path.resolve(__dirname, '../app/globals.css'), 'utf8');

/** Variables declared in the first block whose selector line matches exactly. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`no block for ${selector}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const vars: Record<string, string> = {};
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  return vars;
}

const light = block(':root');
const dark = block('.dark');
const admin = block('html:has([data-admin-theme])');
const adminDark = block('html.dark:has([data-admin-theme])');
const hex = (t: string) => hslTripleToHex(t);

const TEXT_PAIRS: Array<[string, string]> = [
  ['--foreground', '--background'],
  ['--muted-foreground', '--background'],
  ['--muted-foreground', '--secondary'],
  ['--muted-foreground', '--card'],
  ['--card-foreground', '--card'],
  ['--primary-foreground', '--primary'],
  ['--primary-foreground', '--primary-hover'],
  ['--destructive-foreground', '--destructive'],
  ['--success-foreground', '--success'],
  ['--secondary-foreground', '--secondary'],
];

const UI_PAIRS: Array<[string, string]> = [
  ['--ring', '--background'],
  ['--ring', '--card'],
  ['--input', '--card'],
  ['--input', '--background'],
];

describe('storefront tokens (plum & rose gold)', () => {
  it('light theme uses the spec colours', () => {
    expect(hex(light['--background'])).toBe('#FCF8F6');
    expect(hex(light['--secondary'])).toBe('#F4E9EC');
    expect(hex(light['--card'])).toBe('#FFFFFF');
    expect(hex(light['--primary'])).toBe('#5A2346');
    expect(hex(light['--foreground'])).toBe('#22161D');
    expect(hex(light['--muted-foreground'])).toBe('#5A4852');
    expect(hex(light['--highlight'])).toBe('#C98B6B');
    expect(hex(light['--ring'])).toBe('#A86E50');
  });

  for (const [name, theme] of [['light', light], ['dark', dark]] as const) {
    it(`${name}: every text pair passes AA (4.5:1)`, () => {
      for (const [fg, bg] of TEXT_PAIRS) {
        expect(theme[fg], `${name} ${fg}`).toBeDefined();
        expect(contrastRatio(theme[fg], theme[bg]), `${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${name}: focus ring and input borders reach 3:1`, () => {
      for (const [fg, bg] of UI_PAIRS) {
        expect(contrastRatio(theme[fg], theme[bg]), `${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

describe('admin keeps its previous look', () => {
  it('restores the old token values on admin pages, portals included', () => {
    expect(admin['--primary']).toBe('0 0% 12%');
    expect(admin['--background']).toBe('38 18% 93%');
    expect(admin['--font-heading']).toMatch(/^ui-sans-serif, system-ui/); // what prod admin renders
    expect(adminDark['--primary']).toBe('43 68% 47%');
    expect(adminDark['--background']).toBe('0 0% 3%');
  });

  it('defines the admin: variant on the html element', () => {
    expect(css).toMatch(/@custom-variant admin \(&:where\(html:has\(\[data-admin-theme\]\) \*\)\);/);
  });
});
