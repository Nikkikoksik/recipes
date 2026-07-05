'use client';

import { usePathname } from 'next/navigation';
import TopNav from './TopNav';

export default function ActiveTabNav({
  you,
  partner,
  shoppingCount,
}: {
  you: string;
  partner: string;
  shoppingCount: number;
}) {
  const pathname = usePathname();
  const active = pathname?.includes('/shopping') ? 'shopping' : 'recipes';
  return <TopNav active={active} shoppingCount={shoppingCount} you={you} partner={partner} />;
}
