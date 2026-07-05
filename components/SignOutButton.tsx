'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  return (
    <button
      onClick={signOut}
      className="topnav-signout"
      style={{ font: "600 11px 'Manrope', sans-serif", color: 'var(--gray)', marginLeft: 10 }}
    >
      Sign out
    </button>
  );
}
