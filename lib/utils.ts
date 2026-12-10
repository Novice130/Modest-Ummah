import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const ADMIN = 'admin:';

/** True if `later` (a plain class) sets any property that `adminBase` sets. */
function overrides(later: string, adminBase: string): boolean {
  // twMerge keeps the last of two conflicting classes; if the plain class is
  // dropped when the admin one follows it, they touch the same property.
  return !twMerge(`${later} ${adminBase}`).split(' ').includes(later);
}

/**
 * Class merge. `admin:` classes (components/ui keeps the admin's old look with
 * them) are emitted after every plain utility, so they would beat a plain class
 * an admin page passes in. Drop an `admin:` class when a plain class after it
 * sets the same property, as tailwind-merge does for plain classes.
 */
export function cn(...inputs: ClassValue[]) {
  const merged = twMerge(clsx(inputs));
  if (!merged.includes(ADMIN)) return merged;
  const tokens = merged.split(' ');
  return tokens
    .filter((token, i) => {
      if (!token.startsWith(ADMIN)) return true;
      const base = token.slice(ADMIN.length);
      return !tokens.slice(i + 1).some((later) => !later.includes(ADMIN) && overrides(later, base));
    })
    .join(' ');
}

export function formatPrice(price: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(price);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

/**
 * Single resolver for every product image URL in the app.
 *
 * Accepted inputs:
 * - absolute URLs (http/https) and blob: pass through untouched
 * - root-relative paths (/images/products/x.jpg seeded, /api/media/x
 *   uploaded) pass through untouched
 * - bare filenames resolve to /api/media/<name> (legacy fallback only —
 *   nothing writes this shape anymore)
 *
 * Returns '' for empty input so callers can treat it as "no image".
 */
export function getImageUrl(input: string | { url?: string } | null | undefined): string {
  if (!input) return '';
  const fileName =
    typeof input === 'object' && input !== null && 'url' in input ? (input as any).url : String(input);
  if (!fileName || typeof fileName !== 'string' || fileName === '[object Object]') return '';
  if (
    fileName.startsWith('http://') ||
    fileName.startsWith('https://') ||
    fileName.startsWith('blob:') ||
    fileName.startsWith('/')
  ) {
    return fileName;
  }
  // Bare filenames are a pre-Stage-2 shape that nothing writes any more.
  // Uploads are served from /api/media/, outside public/.
  return `/api/media/${fileName}`;
}

/**
 * Validates an image src for next/image. Returns the resolved URL when it
 * can be rendered (same-origin path or absolute URL), null otherwise.
 */
export function getValidImageSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  if (src.startsWith('blob:')) return src;
  if (src.startsWith('/')) return src;
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return null;
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function generateOrderId(): string {
  const timestamp = Date.now().toString(36);
  // Web Crypto, not Math.random: this runs on the server and in the browser.
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(6));
  const random = Array.from(bytes, (b) => (b % 36).toString(36)).join('');
  return `ORD-${timestamp}-${random}`.toUpperCase();
}

export const COLORS = [
  { name: 'Black', value: '#000000' },
  { name: 'White', value: '#FFFFFF' },
  { name: 'Navy', value: '#345995' },
  { name: 'Sage', value: '#b5c1a0' },
  { name: 'Mocha', value: '#7b5e57' },
  { name: 'Rose', value: '#d4a3a3' },
  { name: 'Gold', value: '#eedbb4' },
  { name: 'Beige', value: '#F5F5DC' },
  { name: 'Gray', value: '#808080' },
  { name: 'Brown', value: '#8B4513' },
] as const;

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'] as const;
