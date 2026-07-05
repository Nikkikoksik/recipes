import RecipesHomeClient from '@/components/RecipesHomeClient';
import { getRecipes } from '@/lib/data';

export default async function RecipesPage() {
  const recipes = await getRecipes();
  return <RecipesHomeClient recipes={recipes} />;
}
