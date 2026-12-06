import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '..');
const LEGACY_UTILITY =
  /(^|:)(bg|text|border|ring|from|to|via|fill|stroke|outline|divide|shadow|placeholder|decoration)-(sage|rose|mocha|gold|navy|deal|backdrop|ink|hairline|brand-gold|brand-charcoal|brand-cream)(-|\/|$)/;
const HEX_ARBITRARY = /\[#[0-9a-fA-F]{3,8}\]/;
const LEGACY_CLASSES = new Set(['btn-primary', 'btn-secondary', 'link-hover', 'card-hover']);

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === 'admin' ? [] : tsxFiles(full);
    return full.endsWith('.tsx') ? [full] : [];
  });
}

/** Storefront files must use the semantic tokens; admin keeps its palette via `admin:`. */
describe('storefront uses only the plum & rose gold tokens', () => {
  it('has no legacy palette classes, hex colours or old custom classes outside admin', () => {
    const offenders: string[] = [];
    for (const file of [...tsxFiles(path.join(ROOT, 'app')), ...tsxFiles(path.join(ROOT, 'components'))]) {
      const tokens = readFileSync(file, 'utf8').split(/[\s"'`{}()]+/);
      for (const token of tokens) {
        if (token.startsWith('admin:')) continue;
        if (LEGACY_UTILITY.test(token) || HEX_ARBITRARY.test(token) || LEGACY_CLASSES.has(token)) {
          offenders.push(`${path.relative(ROOT, file)}: ${token}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
