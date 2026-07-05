import { describe, expect, it } from 'vitest';
import { clampServings, formatQty, scaleAmount } from '@/lib/scaling';

describe('scaleAmount', () => {
  it('scales linearly against base servings', () => {
    expect(scaleAmount(500, 4, 8)).toBe(1000);
    expect(scaleAmount(500, 4, 2)).toBe(250);
  });

  it('rounds to one decimal', () => {
    expect(scaleAmount(1, 3, 1)).toBe(0.3);
    expect(scaleAmount(2, 3, 2)).toBe(1.3);
  });
});

describe('formatQty', () => {
  it('drops trailing .0', () => {
    expect(formatQty(2, 'cups')).toBe('2 cups');
    expect(formatQty(2.0, null)).toBe('2');
  });

  it('keeps one decimal when fractional', () => {
    expect(formatQty(2.5, 'tbsp')).toBe('2.5 tbsp');
  });

  it('omits unit when empty', () => {
    expect(formatQty(3, '')).toBe('3');
  });
});

describe('clampServings', () => {
  it('clamps to the 1–12 range', () => {
    expect(clampServings(0)).toBe(1);
    expect(clampServings(13)).toBe(12);
    expect(clampServings(6)).toBe(6);
  });
});
