import { describe, expect, it } from 'vitest';
import { normalizeIngredientName } from '@/lib/normalize';

describe('normalizeIngredientName', () => {
  it('lowercases and trims', () => {
    expect(normalizeIngredientName('  Garlic ')).toBe('garlic');
  });

  it('singularizes simple plurals', () => {
    expect(normalizeIngredientName('onions')).toBe('onion');
    expect(normalizeIngredientName('carrots')).toBe('carrot');
  });

  it('singularizes -ies plurals', () => {
    expect(normalizeIngredientName('berries')).toBe('berry');
  });

  it('singularizes -oes and -ches plurals', () => {
    expect(normalizeIngredientName('tomatoes')).toBe('tomato');
    expect(normalizeIngredientName('peaches')).toBe('peach');
  });

  it('leaves -ss and -us words alone', () => {
    expect(normalizeIngredientName('swiss')).toBe('swiss');
    expect(normalizeIngredientName('asparagus')).toBe('asparagus');
  });

  it('merges the "2 onions" vs "1 onion" case to the same key', () => {
    expect(normalizeIngredientName('Onions')).toBe(normalizeIngredientName('onion'));
  });
});
