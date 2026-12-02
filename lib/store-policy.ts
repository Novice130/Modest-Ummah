/**
 * Customer-facing store promises. One source for the server's free-shipping
 * rule (lib/shipping.ts) and every banner, badge and trust line that repeats
 * it. No imports, so client components can use it.
 */
export const FREE_SHIPPING_THRESHOLD = 75;
export const RETURN_WINDOW_DAYS = 30;

export const SHIPPING_PROMISE = `Free US shipping over $${FREE_SHIPPING_THRESHOLD} · ${RETURN_WINDOW_DAYS}-day returns`;
