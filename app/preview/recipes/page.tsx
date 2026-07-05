import RecipesHomeClient from '@/components/RecipesHomeClient';
import { FIXTURE_RECIPES } from '../fixtures';

export default function PreviewRecipesPage() {
  return <RecipesHomeClient recipes={FIXTURE_RECIPES} />;
}
