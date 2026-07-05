import ActiveTabNav from '@/components/ActiveTabNav';
import { FIXTURE_SHOPPING } from './fixtures';

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <ActiveTabNav you="Alex" partner="Mia" shoppingCount={FIXTURE_SHOPPING.length} />
      {children}
    </div>
  );
}
