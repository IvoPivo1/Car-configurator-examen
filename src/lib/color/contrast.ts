/** Matches a 6-digit hex colour such as `#2F5D50`. */
export const HEX_COLOUR = /^#[0-9A-Fa-f]{6}$/;

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance of a 6-digit hex colour (WCAG 2.x). */
export function luminance(hex: string): number {
  if (!HEX_COLOUR.test(hex)) throw new Error(`Not a 6-digit hex colour: ${hex}`);
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two hex colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Minimum contrast for normal text (WCAG AA). */
export const AA_TEXT = 4.5;
