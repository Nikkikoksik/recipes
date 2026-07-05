import type { ExtractedRecipe } from '@/lib/types';

const UNIT_WORDS = new Set([
  'cup', 'cups', 'tbsp', 'tablespoon', 'tablespoons', 'tsp', 'teaspoon', 'teaspoons',
  'g', 'gram', 'grams', 'kg', 'oz', 'ounce', 'ounces', 'lb', 'lbs', 'pound', 'pounds',
  'ml', 'l', 'liter', 'liters', 'clove', 'cloves', 'bunch', 'bunches', 'stalk', 'stalks',
  'can', 'cans', 'pinch', 'slice', 'slices', 'piece', 'pieces',
]);

const UNIT_ALIASES: Record<string, string> = {
  tablespoon: 'tbsp', tablespoons: 'tbsp',
  teaspoon: 'tsp', teaspoons: 'tsp',
  gram: 'g', grams: 'g',
  ounce: 'oz', ounces: 'oz',
  pound: 'lb', pounds: 'lb', lbs: 'lb',
  liter: 'l', liters: 'l',
};

const FRACTIONS: Record<string, number> = {
  '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3,
  '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
};

/** Parses a free-text ingredient line like "2 1/2 cups all-purpose flour" into parts. */
export function parseIngredientLine(raw: string): { amount: number | null; unit: string | null; name: string } {
  let text = raw.trim();

  let amount: number | null = null;
  const amountMatch = text.match(
    /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔⅛⅜⅝⅞])\s*/
  );
  if (amountMatch) {
    amount = parseAmountToken(amountMatch[1]);
    text = text.slice(amountMatch[0].length).trim();
  }

  let unit: string | null = null;
  const unitMatch = text.match(/^([a-zA-Z.]+)\s+/);
  if (unitMatch) {
    const candidate = unitMatch[1].toLowerCase().replace(/\.$/, '');
    if (UNIT_WORDS.has(candidate)) {
      unit = UNIT_ALIASES[candidate] ?? candidate;
      text = text.slice(unitMatch[0].length).trim();
    }
  }

  return { amount, unit, name: text || raw.trim() };
}

function parseAmountToken(token: string): number {
  if (token in FRACTIONS) return FRACTIONS[token];
  if (token.includes(' ')) {
    const [whole, frac] = token.split(' ');
    return Number(whole) + parseFraction(frac);
  }
  if (token.includes('/')) return parseFraction(token);
  return Number(token);
}

function parseFraction(token: string): number {
  const [num, den] = token.split('/').map(Number);
  return den ? num / den : 0;
}

/** Extracts base servings from schema.org recipeYield, e.g. "4 servings" or ["4"]. */
function parseServings(recipeYield: unknown): number {
  const raw = Array.isArray(recipeYield) ? recipeYield[0] : recipeYield;
  const match = String(raw ?? '').match(/\d+/);
  return match ? Number(match[0]) : 4;
}

/** Flattens schema.org recipeInstructions, which may be strings, HowToStep objects, or nested HowToSection groups. */
function flattenInstructions(instructions: unknown): string[] {
  if (!instructions) return [];
  const arr = Array.isArray(instructions) ? instructions : [instructions];
  const steps: string[] = [];
  for (const item of arr) {
    if (typeof item === 'string') {
      steps.push(item.trim());
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      if (obj['@type'] === 'HowToSection' && Array.isArray(obj.itemListElement)) {
        steps.push(...flattenInstructions(obj.itemListElement));
      } else if (typeof obj.text === 'string') {
        steps.push(obj.text.trim());
      }
    }
  }
  return steps.filter(Boolean);
}

function extractImageUrl(image: unknown): string | null {
  if (!image) return null;
  if (typeof image === 'string') return image;
  if (Array.isArray(image)) return extractImageUrl(image[0]);
  if (typeof image === 'object') {
    const obj = image as Record<string, unknown>;
    if (typeof obj.url === 'string') return obj.url;
  }
  return null;
}

function findRecipeNode(node: unknown): Record<string, unknown> | null {
  if (!node) return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findRecipeNode(item);
      if (found) return found;
    }
    return null;
  }
  if (typeof node === 'object') {
    const obj = node as Record<string, unknown>;
    const type = obj['@type'];
    const types = Array.isArray(type) ? type : [type];
    if (types.includes('Recipe')) return obj;
    if (Array.isArray(obj['@graph'])) return findRecipeNode(obj['@graph']);
  }
  return null;
}

/** Extracts a schema.org Recipe from a page's JSON-LD blocks, or null if none is found. */
export function extractRecipeFromHtml(html: string, sourceUrl: string): ExtractedRecipe | null {
  const scriptRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;

  while ((match = scriptRegex.exec(html))) {
    let json: unknown;
    try {
      json = JSON.parse(match[1].trim());
    } catch {
      continue;
    }

    const recipeNode = findRecipeNode(json);
    if (!recipeNode) continue;

    const name = typeof recipeNode.name === 'string' ? recipeNode.name : null;
    if (!name) continue;

    const ingredientLines = Array.isArray(recipeNode.recipeIngredient)
      ? (recipeNode.recipeIngredient as unknown[]).filter((x): x is string => typeof x === 'string')
      : [];

    return {
      title: name,
      sourceDomain: new URL(sourceUrl).hostname.replace(/^www\./, ''),
      imageUrl: extractImageUrl(recipeNode.image),
      totalTimeText: typeof recipeNode.totalTime === 'string' ? formatIsoDuration(recipeNode.totalTime) : null,
      baseServings: parseServings(recipeNode.recipeYield),
      ingredients: ingredientLines.map((line) => ({ ...parseIngredientLine(line), rawText: line })),
      steps: flattenInstructions(recipeNode.recipeInstructions),
    };
  }

  return null;
}

/** Converts an ISO 8601 duration like "PT30M" or "PT1H15M" into "1 hr 15 min". */
function formatIsoDuration(iso: string): string | null {
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
  if (!match) return null;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  if (!hours && !minutes) return null;
  const parts = [];
  if (hours) parts.push(`${hours} hr`);
  if (minutes) parts.push(`${minutes} min`);
  return parts.join(' ');
}
