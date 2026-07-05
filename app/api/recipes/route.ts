import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { ExtractedRecipe } from '@/lib/types';

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('household_id')
    .eq('id', user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: 'No household found for this user' }, { status: 400 });
  }

  const { recipe, sourceUrl }: { recipe: ExtractedRecipe; sourceUrl: string } = await request.json();

  const { data: savedRecipe, error: recipeError } = await supabase
    .from('recipes')
    .insert({
      household_id: profile.household_id,
      title: recipe.title,
      source_url: sourceUrl,
      source_domain: recipe.sourceDomain,
      image_url: recipe.imageUrl,
      total_time_text: recipe.totalTimeText,
      base_servings: recipe.baseServings,
      created_by: user.id,
    })
    .select()
    .single();

  if (recipeError || !savedRecipe) {
    return NextResponse.json({ error: 'Could not save recipe' }, { status: 500 });
  }

  if (recipe.ingredients.length > 0) {
    await supabase.from('ingredients').insert(
      recipe.ingredients.map((ing, i) => ({
        recipe_id: savedRecipe.id,
        name: ing.name,
        amount: ing.amount,
        unit: ing.unit,
        raw_text: ing.rawText,
        position: i,
      }))
    );
  }

  if (recipe.steps.length > 0) {
    await supabase.from('steps').insert(
      recipe.steps.map((text, i) => ({
        recipe_id: savedRecipe.id,
        position: i,
        text,
      }))
    );
  }

  return NextResponse.json({ recipe: savedRecipe });
}
