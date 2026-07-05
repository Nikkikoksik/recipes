/**
 * Normalizes an ingredient name for shopping-list merge matching:
 * lowercase, trimmed, naive singular form. Good enough for the common
 * "2 onions" / "1 onion" case without pulling in a full NLP dependency.
 */
export function normalizeIngredientName(name: string): string {
  const trimmed = name.trim().toLowerCase();
  if (trimmed.endsWith('ies') && trimmed.length > 3) {
    return trimmed.slice(0, -3) + 'y';
  }
  if (trimmed.endsWith('oes') || trimmed.endsWith('shes') || trimmed.endsWith('ches')) {
    return trimmed.slice(0, -2);
  }
  if (trimmed.endsWith('ss') || trimmed.endsWith('us')) {
    return trimmed;
  }
  if (trimmed.endsWith('s') && trimmed.length > 1) {
    return trimmed.slice(0, -1);
  }
  return trimmed;
}
