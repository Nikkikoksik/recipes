import { describe, expect, it } from 'vitest';
import { extractRecipeFromHtml, parseIngredientLine } from '@/lib/recipeParser';

describe('parseIngredientLine', () => {
  it('parses amount, unit, and name', () => {
    expect(parseIngredientLine('2 cups rice')).toEqual({ amount: 2, unit: 'cups', name: 'rice' });
  });

  it('parses mixed fractions', () => {
    expect(parseIngredientLine('2 1/2 cups all-purpose flour')).toEqual({
      amount: 2.5,
      unit: 'cups',
      name: 'all-purpose flour',
    });
  });

  it('parses unicode fractions', () => {
    expect(parseIngredientLine('½ tsp salt')).toEqual({ amount: 0.5, unit: 'tsp', name: 'salt' });
  });

  it('normalizes unit aliases', () => {
    expect(parseIngredientLine('3 tablespoons soy sauce')).toEqual({
      amount: 3,
      unit: 'tbsp',
      name: 'soy sauce',
    });
  });

  it('handles missing amount', () => {
    expect(parseIngredientLine('salt to taste')).toEqual({ amount: null, unit: null, name: 'salt to taste' });
  });

  it('handles amount with no recognized unit', () => {
    expect(parseIngredientLine('2 eggs')).toEqual({ amount: 2, unit: null, name: 'eggs' });
  });

  it('parses decimal amounts', () => {
    expect(parseIngredientLine('1.5 kg beef chuck')).toEqual({ amount: 1.5, unit: 'kg', name: 'beef chuck' });
  });
});

describe('extractRecipeFromHtml', () => {
  const recipeJson = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: 'Test Soup',
    image: ['https://example.com/soup.jpg'],
    recipeYield: '4 servings',
    totalTime: 'PT1H15M',
    recipeIngredient: ['2 cups broth', '1 onion'],
    recipeInstructions: [
      { '@type': 'HowToStep', text: 'Chop the onion.' },
      { '@type': 'HowToStep', text: 'Simmer in broth.' },
    ],
  };

  function htmlWith(json: unknown) {
    return `<html><head><script type="application/ld+json">${JSON.stringify(json)}</script></head></html>`;
  }

  it('extracts a plain Recipe node', () => {
    const result = extractRecipeFromHtml(htmlWith(recipeJson), 'https://www.example.com/soup');
    expect(result).not.toBeNull();
    expect(result!.title).toBe('Test Soup');
    expect(result!.sourceDomain).toBe('example.com');
    expect(result!.imageUrl).toBe('https://example.com/soup.jpg');
    expect(result!.totalTimeText).toBe('1 hr 15 min');
    expect(result!.baseServings).toBe(4);
    expect(result!.ingredients).toHaveLength(2);
    expect(result!.ingredients[0]).toMatchObject({ amount: 2, unit: 'cups', name: 'broth' });
    expect(result!.steps).toEqual(['Chop the onion.', 'Simmer in broth.']);
  });

  it('finds a Recipe inside an @graph array', () => {
    const graph = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage' }, recipeJson] };
    const result = extractRecipeFromHtml(htmlWith(graph), 'https://example.com/x');
    expect(result?.title).toBe('Test Soup');
  });

  it('flattens HowToSection groups', () => {
    const sectioned = {
      ...recipeJson,
      recipeInstructions: [
        {
          '@type': 'HowToSection',
          itemListElement: [{ '@type': 'HowToStep', text: 'Step A.' }, { '@type': 'HowToStep', text: 'Step B.' }],
        },
      ],
    };
    const result = extractRecipeFromHtml(htmlWith(sectioned), 'https://example.com/x');
    expect(result?.steps).toEqual(['Step A.', 'Step B.']);
  });

  it('returns null when no JSON-LD recipe exists', () => {
    expect(extractRecipeFromHtml('<html><body>Just a blog post</body></html>', 'https://example.com')).toBeNull();
  });

  it('skips malformed JSON-LD blocks and keeps looking', () => {
    const html = `<script type="application/ld+json">{not json}</script>${htmlWith(recipeJson)}`;
    expect(extractRecipeFromHtml(html, 'https://example.com')?.title).toBe('Test Soup');
  });
});
