import ShoppingListClient from '@/components/ShoppingListClient';
import { getHouseholdmates, getShoppingItems } from '@/lib/data';

export default async function ShoppingPage() {
  const [items, { partner }] = await Promise.all([getShoppingItems(), getHouseholdmates()]);
  return <ShoppingListClient initialItems={items} partner={partner} />;
}
