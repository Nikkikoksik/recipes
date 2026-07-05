import RecipeDetailClient from '@/components/RecipeDetailClient';
import { FIXTURE_RECIPE_DETAILS } from '../../fixtures';

export default function PreviewRecipeDetailPage() {
  return <RecipeDetailClient recipe={FIXTURE_RECIPE_DETAILS.stirfry} />;
}
