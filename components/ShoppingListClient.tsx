'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatQty } from '@/lib/scaling';
import { CATEGORY_ORDER, type ShoppingItem } from '@/lib/types';

export default function ShoppingListClient({
  initialItems,
  partner,
}: {
  initialItems: ShoppingItem[];
  partner: string;
}) {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel('shopping_items_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shopping_items' }, (payload) => {
        setItems((current) => {
          if (payload.eventType === 'DELETE') {
            return current.filter((item) => item.id !== (payload.old as ShoppingItem).id);
          }
          const updated = payload.new as ShoppingItem;
          const exists = current.some((item) => item.id === updated.id);
          if (exists) {
            return current.map((item) => (item.id === updated.id ? updated : item));
          }
          return [...current, updated];
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function toggleChecked(item: ShoppingItem) {
    setItems((current) =>
      current.map((it) => (it.id === item.id ? { ...it, checked: !it.checked } : it))
    );
    const supabase = createClient();
    await supabase.from('shopping_items').update({ checked: !item.checked }).eq('id', item.id);
  }

  async function clearChecked() {
    const checkedIds = items.filter((it) => it.checked).map((it) => it.id);
    if (checkedIds.length === 0) return;
    setItems((current) => current.filter((it) => !it.checked));
    const supabase = createClient();
    await supabase.from('shopping_items').delete().in('id', checkedIds);
  }

  const groups = CATEGORY_ORDER.map((name) => ({
    name,
    items: items.filter((it) => it.category === name),
  })).filter((g) => g.items.length > 0);

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '28px 28px 60px' }}>
      <div className="between">
        <div className="col" style={{ gap: 2 }}>
          <div style={{ font: "800 24px 'Manrope', sans-serif" }}>Shopping List</div>
          <div style={{ font: "400 12.5px 'Manrope', sans-serif", color: 'var(--gray)' }}>
            {items.length} items{partner ? ` · shared with ${partner}` : ''}
          </div>
        </div>
        <button onClick={clearChecked} style={{ font: "700 12px 'Manrope', sans-serif", color: 'var(--teal)' }}>
          Clear checked
        </button>
      </div>

      {items.length === 0 && (
        <div
          style={{
            marginTop: 40,
            textAlign: 'center',
            color: 'oklch(60% 0 0)',
            font: "400 13px 'Manrope', sans-serif",
          }}
        >
          Nothing on the list yet — add ingredients from a recipe.
        </div>
      )}

      {groups.map((group) => (
        <div key={group.name} style={{ marginTop: 18 }}>
          <div
            style={{
              font: "800 11px 'Manrope', sans-serif",
              color: 'var(--gray)',
              textTransform: 'uppercase',
              letterSpacing: '.6px',
            }}
          >
            {group.name}
          </div>
          {group.items.map((item) => (
            <div
              key={item.id}
              className="between"
              style={{ padding: '9px 0', borderBottom: '1px solid var(--hairline)' }}
            >
              <div className="row" style={{ gap: 10 }}>
                <div
                  onClick={() => toggleChecked(item)}
                  className="chk tap-expand"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 5,
                    flex: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    font: '13px sans-serif',
                    cursor: 'pointer',
                    userSelect: 'none',
                    border: '1.5px solid var(--teal)',
                    background: item.checked ? 'var(--teal)' : 'transparent',
                    color: '#fff',
                  }}
                  role="checkbox"
                  aria-checked={item.checked}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleChecked(item);
                    }
                  }}
                >
                  {item.checked ? '✓' : ''}
                </div>
                <div className="col" style={{ gap: 1 }}>
                  <div
                    style={{
                      font: "500 13.5px 'Manrope', sans-serif",
                      color: item.checked ? 'var(--checked-fade)' : 'inherit',
                      textDecoration: item.checked ? 'line-through' : 'none',
                    }}
                  >
                    {item.name}
                  </div>
                  {item.sources.length > 0 && (
                    <div style={{ font: "400 10.5px 'Manrope', sans-serif", color: 'oklch(62% 0 0)' }}>
                      {item.sources.join(' + ')}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ font: "600 12.5px 'Manrope', sans-serif", color: 'var(--gray)' }}>
                {formatQty(item.amount, item.unit)}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
