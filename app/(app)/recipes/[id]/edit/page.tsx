import { notFound } from 'next/navigation';
import RecipeFormClient from '@/components/RecipeFormClient';
import { getRecipeWithDetails } from '@/lib/data';

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await getRecipeWithDetails(id);
  if (!recipe) notFound();
  return <RecipeFormClient householdId={recipe.household_id} existing={recipe} />;
}
