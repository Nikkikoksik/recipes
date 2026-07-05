import ShoppingListClient from '@/components/ShoppingListClient';
import { FIXTURE_SHOPPING } from '../fixtures';

export default function PreviewShoppingPage() {
  return <ShoppingListClient initialItems={FIXTURE_SHOPPING} partner="Mia" />;
}
