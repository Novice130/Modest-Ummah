/** Controls a keyboard user can reach with Tab. */
export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Where Tab should go inside a modal panel, or null to let the browser move
 * focus normally. Keeps focus from leaving a panel marked aria-modal.
 */
export function wrapFocus<T>(focusables: readonly T[], active: unknown, shiftKey: boolean): T | null {
  if (focusables.length === 0) return null;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!focusables.includes(active as T)) return shiftKey ? last : first;
  if (!shiftKey && active === last) return first;
  if (shiftKey && active === first) return last;
  return null;
}
