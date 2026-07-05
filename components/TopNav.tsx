import Link from 'next/link';
import SignOutButton from './SignOutButton';

function initialsAvatar(name: string, tone: 'teal' | 'gray', offset: boolean) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const bg = tone === 'teal' ? 'var(--teal-tint)' : 'var(--avatar-gray-bg)';
  const color = tone === 'teal' ? 'var(--teal-text)' : 'var(--avatar-gray-text)';
  return (
    <div
      style={{
        width: 30,
        height: 30,
        borderRadius: 999,
        background: bg,
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        font: "700 12px 'Manrope', sans-serif",
        border: '2px solid #fff',
        boxShadow: '0 0 0 1px var(--border)',
        marginLeft: offset ? -10 : 0,
        flex: 'none',
      }}
    >
      {initial}
    </div>
  );
}

export default function TopNav({
  active,
  shoppingCount,
  you,
  partner,
}: {
  active: 'recipes' | 'shopping';
  shoppingCount: number;
  you: string;
  partner: string;
}) {
  return (
    <div className="between topnav">
      <div className="row topnav-left">
        <div className="topnav-wordmark">Our Kitchen</div>
        <div className="row topnav-tabs">
          <Link
            href="/recipes"
            className="topnav-tab"
            style={{
              color: active === 'recipes' ? 'var(--ink)' : 'var(--gray)',
              borderBottom: `2px solid ${active === 'recipes' ? 'var(--teal)' : 'transparent'}`,
            }}
          >
            Recipes
          </Link>
          <Link
            href="/shopping"
            className="row topnav-tab"
            style={{
              gap: 6,
              color: active === 'shopping' ? 'var(--ink)' : 'var(--gray)',
              borderBottom: `2px solid ${active === 'shopping' ? 'var(--teal)' : 'transparent'}`,
            }}
          >
            <span>Shopping List</span>
            {shoppingCount > 0 && (
              <span
                style={{
                  background: 'var(--teal)',
                  color: '#fff',
                  font: "700 10.5px 'Manrope', sans-serif",
                  borderRadius: 999,
                  padding: '1px 7px',
                }}
              >
                {shoppingCount}
              </span>
            )}
          </Link>
        </div>
      </div>
      <div className="row topnav-right">
        {initialsAvatar(you, 'teal', false)}
        {initialsAvatar(partner, 'gray', true)}
        <SignOutButton />
      </div>
    </div>
  );
}
