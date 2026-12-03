import { describe, expect, it } from 'vitest';
import { wrapFocus } from '@/lib/focus-trap';

const [a, b, c] = ['a', 'b', 'c'].map((id) => ({ id }));

/** Tab inside a modal panel: the last control wraps to the first and back. */
describe('wrapFocus', () => {
  it('wraps Tab from the last control to the first', () => {
    expect(wrapFocus([a, b, c], c, false)).toBe(a);
  });
  it('wraps Shift+Tab from the first control to the last', () => {
    expect(wrapFocus([a, b, c], a, true)).toBe(c);
  });
  it('leaves Tab alone in the middle of the panel', () => {
    expect(wrapFocus([a, b, c], b, false)).toBeNull();
    expect(wrapFocus([a, b, c], b, true)).toBeNull();
  });
  it('pulls focus back in when it is outside the panel', () => {
    expect(wrapFocus([a, b, c], { id: 'page' }, false)).toBe(a);
    expect(wrapFocus([a, b, c], null, true)).toBe(c);
  });
  it('does nothing when the panel has no controls', () => {
    expect(wrapFocus([], a, false)).toBeNull();
  });
});
