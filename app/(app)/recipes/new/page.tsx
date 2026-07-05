import RecipeFormClient from '@/components/RecipeFormClient';
import { getCurrentProfile } from '@/lib/data';

export default async function NewRecipePage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return (
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 28px', textAlign: 'center' }}>
        <div style={{ font: "400 13px 'Manrope', sans-serif", color: 'var(--gray)' }}>
          Your account isn&apos;t linked to a household yet — run the household setup step in
          Supabase, then reload this page.
        </div>
      </div>
    );
  }

  return <RecipeFormClient householdId={profile.household_id} />;
}
