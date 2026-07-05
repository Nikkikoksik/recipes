import ActiveTabNav from '@/components/ActiveTabNav';
import { getHouseholdmates, getShoppingItems } from '@/lib/data';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [{ you, partner }, items] = await Promise.all([getHouseholdmates(), getShoppingItems()]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <ActiveTabNav you={you} partner={partner} shoppingCount={items.length} />
      {children}
    </div>
  );
}
