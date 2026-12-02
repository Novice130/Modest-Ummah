/** WCAG 2.x helpers for token tests. Colours are shadcn HSL triples ("H S% L%") or #RRGGBB. */

export function hslTripleToHex(triple: string): string {
  const [h, s, l] = triple
    .trim()
    .split(/\s+/)
    .map((part) => parseFloat(part));
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

function toHex(color: string): string {
  return color.trim().startsWith('#') ? color.trim().toUpperCase() : hslTripleToHex(color);
}

function luminance(color: string): number {
  const hex = toHex(color).slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
