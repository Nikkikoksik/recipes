'use client';

import { useState } from 'react';
import RecipeCard from './RecipeCard';
import ImportPanel from './ImportPanel';
import type { Recipe } from '@/lib/types';

export default function RecipesHomeClient({ recipes }: { recipes: Recipe[] }) {
  const [showImport, setShowImport] = useState(false);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 28px 60px' }}>
      <div className="between">
        <div className="col" style={{ gap: 2 }}>
          <div style={{ font: "800 24px 'Manrope', sans-serif" }}>Recipes</div>
          <div style={{ font: "400 13px 'Manrope', sans-serif", color: 'var(--gray)' }}>
            {recipes.length} saved
          </div>
        </div>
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

      {showImport && <ImportPanel onClose={() => setShowImport(false)} />}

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
      ) : (
        <div
          style={{
            marginTop: 22,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
            gap: 16,
          }}
        >
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}
