/**
 * Scales an ingredient amount for a chosen serving count and formats it for
 * display. Ported from the design prototype's `fmtQty`, generalized to a
 * per-recipe base_servings instead of a hardcoded 4.
 */
export function scaleAmount(baseAmount: number, baseServings: number, selectedServings: number): number {
  const scaled = (baseAmount * selectedServings) / baseServings;
  return Math.round(scaled * 10) / 10;
}

export function formatQty(amount: number, unit: string | null): string {
  const rounded = Math.round(amount * 10) / 10;
  const text = rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1);
  return unit ? `${text} ${unit}` : text;
}

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 12;

export function clampServings(value: number): number {
  return Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, value));
}
