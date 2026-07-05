import { createClient } from '@/lib/supabase/client';
import { normalizeIngredientName } from '@/lib/normalize';
import type { Category } from '@/lib/types';

const DEFAULT_CATEGORY: Category = 'Pantry';

/**
 * Adds a scaled ingredient amount to the shared shopping list, merging with
 * an existing row of the same (normalized name, unit) via the atomic
 * `add_shopping_item` database function.
 */
export async function addIngredientToShopping(
  name: string,
  amount: number,
  unit: string,
  sourceLabel: string
) {
  const supabase = createClient();
  const normalized = normalizeIngredientName(name);

  const { data: categoryRow } = await supabase
    .from('ingredient_categories')
    .select('category')
    .eq('normalized_name', normalized)
    .maybeSingle();

  const category = (categoryRow?.category as Category | undefined) ?? DEFAULT_CATEGORY;

  const { error } = await supabase.rpc('add_shopping_item', {
    p_name: name,
    p_normalized_name: normalized,
    p_amount: amount,
    p_unit: unit ?? '',
    p_category: category,
    p_source: sourceLabel,
  });

  if (error) throw error;
}
