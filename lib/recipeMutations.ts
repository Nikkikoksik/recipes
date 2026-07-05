import { createClient } from '@/lib/supabase/client';
import { parseIngredientLine } from '@/lib/recipeParser';
import type { Recipe } from '@/lib/types';

export interface RecipeFormValues {
  title: string;
  baseServings: number;
  totalTimeText: string;
  /** One ingredient per line, free text — parsed into amount/unit/name. */
  ingredientsText: string;
  /** One step per line. */
  stepsText: string;
}

function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

async function insertDetails(recipeId: string, values: RecipeFormValues) {
  const supabase = createClient();
  const ingredientLines = parseLines(values.ingredientsText);
  const stepLines = parseLines(values.stepsText);

  if (ingredientLines.length > 0) {
    const { error } = await supabase.from('ingredients').insert(
      ingredientLines.map((line, i) => {
        const parsed = parseIngredientLine(line);
        return {
          recipe_id: recipeId,
          name: parsed.name,
          amount: parsed.amount,
          unit: parsed.unit,
          raw_text: line,
          position: i,
        };
      })
    );
    if (error) throw error;
  }

  if (stepLines.length > 0) {
    const { error } = await supabase.from('steps').insert(
      stepLines.map((text, i) => ({ recipe_id: recipeId, position: i, text }))
    );
    if (error) throw error;
  }
}

export async function createRecipe(householdId: string, values: RecipeFormValues): Promise<Recipe> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: recipe, error } = await supabase
    .from('recipes')
    .insert({
      household_id: householdId,
      title: values.title.trim(),
      total_time_text: values.totalTimeText.trim() || null,
      base_servings: values.baseServings,
      created_by: user?.id ?? null,
    })
    .select()
    .single();

  if (error || !recipe) throw error ?? new Error('Could not save recipe');
  await insertDetails(recipe.id, values);
  return recipe;
}

export async function updateRecipe(recipeId: string, values: RecipeFormValues): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from('recipes')
    .update({
      title: values.title.trim(),
      total_time_text: values.totalTimeText.trim() || null,
      base_servings: values.baseServings,
    })
    .eq('id', recipeId);
  if (error) throw error;

  // Replace ingredients and steps wholesale — far simpler than diffing rows,
  // and correct at this scale since nothing else references them by id.
  const [{ error: ingErr }, { error: stepErr }] = await Promise.all([
    supabase.from('ingredients').delete().eq('recipe_id', recipeId),
    supabase.from('steps').delete().eq('recipe_id', recipeId),
  ]);
  if (ingErr) throw ingErr;
  if (stepErr) throw stepErr;

  await insertDetails(recipeId, values);
}

export async function deleteRecipe(recipeId: string): Promise<void> {
  const supabase = createClient();
  // Ingredients and steps cascade via their foreign keys.
  const { error } = await supabase.from('recipes').delete().eq('id', recipeId);
  if (error) throw error;
}
