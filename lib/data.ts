import { createClient } from '@/lib/supabase/server';
import { CATEGORY_ORDER, type Recipe, type RecipeWithDetails, type ShoppingItem } from '@/lib/types';

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, household_id, display_name')
    .eq('id', user.id)
    .single();

  return profile;
}

export async function getHouseholdmates() {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  if (!profile) return { you: '', partner: '' };

  const { data: mates } = await supabase
    .from('profiles')
    .select('id, display_name')
    .eq('household_id', profile.household_id);

  const you = mates?.find((m) => m.id === profile.id)?.display_name ?? '';
  const partner = mates?.find((m) => m.id !== profile.id)?.display_name ?? '';
  return { you, partner };
}

export async function getRecipes(): Promise<Recipe[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('recipes').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getRecipeWithDetails(id: string): Promise<RecipeWithDetails | null> {
  const supabase = await createClient();
  const { data: recipe, error } = await supabase.from('recipes').select('*').eq('id', id).single();
  if (error || !recipe) return null;

  const [{ data: ingredients }, { data: steps }] = await Promise.all([
    supabase.from('ingredients').select('*').eq('recipe_id', id).order('position'),
    supabase.from('steps').select('*').eq('recipe_id', id).order('position'),
  ]);

  return { ...recipe, ingredients: ingredients ?? [], steps: steps ?? [] };
}

export async function getShoppingItems(): Promise<ShoppingItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from('shopping_items').select('*').order('name');
  if (error) throw error;
  return data ?? [];
}

export function groupShoppingItems(items: ShoppingItem[]) {
  const map = new Map<string, ShoppingItem[]>();
  for (const item of items) {
    const list = map.get(item.category) ?? [];
    list.push(item);
    map.set(item.category, list);
  }
  return CATEGORY_ORDER.filter((c) => map.has(c)).map((c) => ({ name: c, items: map.get(c)! }));
}
