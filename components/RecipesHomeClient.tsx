'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import RecipeCard from './RecipeCard';
import ImportPanel from './ImportPanel';
import type { Recipe } from '@/lib/types';

export default function RecipesHomeClient({ recipes }: { recipes: Recipe[] }) {
  const [showImport, setShowImport] = useState(false);
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recipes;
    return recipes.filter((r) => r.title.toLowerCase().includes(q));
  }, [recipes, query]);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 28px 60px' }}>
      <div className="between" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="col" style={{ gap: 2 }}>
          <div style={{ font: "800 24px 'Manrope', sans-serif" }}>Recipes</div>
          <div style={{ font: "400 13px 'Manrope', sans-serif", color: 'var(--gray)' }}>
            {recipes.length} saved
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Link
            href="/recipes/new"
            style={{
              font: "700 13px 'Manrope', sans-serif",
              color: 'var(--teal-text)',
              border: '1px solid var(--teal)',
              borderRadius: 8,
              padding: '9px 14px',
            }}
          >
            Write your own
          </Link>
          <button
            onClick={() => setShowImport((v) => !v)}
            style={{
              font: "700 13px 'Manrope', sans-serif",
              background: 'var(--teal)',
              color: '#fff',
              borderRadius: 8,
              padding: '10px 16px',
            }}
          >
            + Import recipe
          </button>
        </div>
      </div>

      {showImport && <ImportPanel onClose={() => setShowImport(false)} />}

      {recipes.length > 3 && (
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes…"
          aria-label="Search recipes"
          style={{
            marginTop: 18,
            width: '100%',
            border: '1px solid var(--input-border)',
            borderRadius: 7,
            padding: '9px 12px',
            font: "400 13px 'Manrope', sans-serif",
            outline: 'none',
            background: '#fff',
          }}
        />
      )}

      {recipes.length === 0 ? (
        <div
          style={{
            marginTop: 40,
            textAlign: 'center',
            color: 'oklch(60% 0 0)',
            font: "400 13px 'Manrope', sans-serif",
          }}
        >
          No recipes yet — paste a link above to save your first one.
        </div>
      ) : visible.length === 0 ? (
        <div
          style={{
            marginTop: 40,
            textAlign: 'center',
            color: 'oklch(60% 0 0)',
            font: "400 13px 'Manrope', sans-serif",
          }}
        >
          No recipes match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div
          style={{
            marginTop: 22,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
            gap: 16,
          }}
        >
          {visible.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
