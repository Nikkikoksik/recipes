'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatQty } from '@/lib/scaling';
import { addIngredientToShopping } from '@/lib/shoppingActions';
import { CATEGORY_ORDER, type Category, type ShoppingItem } from '@/lib/types';

export default function ShoppingListClient({
  initialItems,
  partner,
}: {
  initialItems: ShoppingItem[];
  partner: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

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

  async function refetchItems() {
    const supabase = createClient();
    const { data } = await supabase.from('shopping_items').select('*').order('name');
    if (data) setItems(data);
  }

  async function handleManualAdd(e: React.FormEvent) {
    e.preventDefault();
    if (adding || !newName.trim()) return;
    setAdding(true);
    setAddError(null);
    try {
      await addIngredientToShopping(newName.trim(), Number(newQty) || 0, newUnit.trim(), 'Added by hand');
      setNewName('');
      setNewQty('');
      setNewUnit('');
      // Realtime will usually echo the change, but refetch so the row appears
      // immediately even if the subscription is slow or dropped.
      await refetchItems();
    } catch {
      setAddError("Couldn't add that — check your connection and try again.");
    } finally {
      setAdding(false);
    }
  }

  async function changeCategory(item: ShoppingItem, category: Category) {
    setItems((current) => current.map((it) => (it.id === item.id ? { ...it, category } : it)));
    const supabase = createClient();
    await supabase.from('shopping_items').update({ category }).eq('id', item.id);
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

      <form onSubmit={handleManualAdd} className="row" style={{ gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add an item…"
          aria-label="Item name"
          style={{
            flex: '2 1 160px',
            border: '1px solid var(--input-border)',
            borderRadius: 7,
            padding: '9px 12px',
            font: "400 13px 'Manrope', sans-serif",
            outline: 'none',
            background: '#fff',
          }}
        />
        <input
          value={newQty}
          onChange={(e) => setNewQty(e.target.value)}
          placeholder="Qty"
          aria-label="Quantity"
          inputMode="decimal"
          style={{
            flex: '0 1 64px',
            minWidth: 52,
            border: '1px solid var(--input-border)',
            borderRadius: 7,
            padding: '9px 10px',
            font: "400 13px 'Manrope', sans-serif",
            outline: 'none',
            background: '#fff',
          }}
        />
        <input
          value={newUnit}
          onChange={(e) => setNewUnit(e.target.value)}
          placeholder="Unit"
          aria-label="Unit"
          style={{
            flex: '0 1 80px',
            minWidth: 60,
            border: '1px solid var(--input-border)',
            borderRadius: 7,
            padding: '9px 10px',
            font: "400 13px 'Manrope', sans-serif",
            outline: 'none',
            background: '#fff',
          }}
        />
        <button
          type="submit"
          disabled={adding}
          style={{
            font: "700 12.5px 'Manrope', sans-serif",
            background: 'var(--teal)',
            color: '#fff',
            borderRadius: 7,
            padding: '9px 16px',
            opacity: adding ? 0.7 : 1,
          }}
        >
          {adding ? 'Adding…' : 'Add'}
        </button>
      </form>
      {addError && (
        <div style={{ marginTop: 8, font: "400 12px 'Manrope', sans-serif", color: 'oklch(50% 0.15 25)' }}>
          {addError}
        </div>
      )}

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
              <div className="col" style={{ gap: 2, alignItems: 'flex-end' }}>
                <div style={{ font: "600 12.5px 'Manrope', sans-serif", color: 'var(--gray)' }}>
                  {formatQty(item.amount, item.unit)}
                </div>
                <select
                  value={item.category}
                  onChange={(e) => changeCategory(item, e.target.value as Category)}
                  aria-label={`Category for ${item.name}`}
                  style={{
                    font: "400 10px 'Manrope', sans-serif",
                    color: 'oklch(62% 0 0)',
                    border: 'none',
                    background: 'transparent',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'right',
                  }}
                >
                  {CATEGORY_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
