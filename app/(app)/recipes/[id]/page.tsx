import { notFound } from 'next/navigation';
import RecipeDetailClient from '@/components/RecipeDetailClient';
import { getRecipeWithDetails } from '@/lib/data';

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await getRecipeWithDetails(id);
  if (!recipe) notFound();
  return <RecipeDetailClient recipe={recipe} />;
}
