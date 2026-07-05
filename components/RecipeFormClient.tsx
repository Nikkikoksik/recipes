'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createRecipe, updateRecipe, type RecipeFormValues } from '@/lib/recipeMutations';
import { MAX_SERVINGS, MIN_SERVINGS, clampServings } from '@/lib/scaling';
import type { RecipeWithDetails } from '@/lib/types';

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--input-border)',
  borderRadius: 7,
  padding: '9px 12px',
  font: "400 13px 'Manrope', sans-serif",
  outline: 'none',
  background: '#fff',
};

const labelStyle: React.CSSProperties = { font: "700 13px 'Manrope', sans-serif" };

/**
 * Create/edit form for a recipe. Ingredients and steps are entered one per
 * line; ingredient lines are parsed into amount/unit/name on save with the
 * same parser the URL import uses, so "2 cups rice" behaves identically
 * from either path.
 */
export default function RecipeFormClient({
  householdId,
  existing,
}: {
  householdId: string;
  existing?: RecipeWithDetails;
}) {
  const router = useRouter();
  const isEdit = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [servings, setServings] = useState(existing?.base_servings ?? 4);
  const [timeText, setTimeText] = useState(existing?.total_time_text ?? '');
  const [ingredientsText, setIngredientsText] = useState(
    existing?.ingredients.map((i) => i.raw_text ?? [i.amount, i.unit, i.name].filter(Boolean).join(' ')).join('\n') ?? ''
  );
  const [stepsText, setStepsText] = useState(existing?.steps.map((s) => s.text).join('\n') ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    const values: RecipeFormValues = {
      title,
      baseServings: clampServings(servings),
      totalTimeText: timeText,
      ingredientsText,
      stepsText,
    };

    try {
      if (isEdit && existing) {
        await updateRecipe(existing.id, values);
        router.push(`/recipes/${existing.id}`);
      } else {
        const recipe = await createRecipe(householdId, values);
        router.push(`/recipes/${recipe.id}`);
      }
      router.refresh();
    } catch {
      setError("Couldn't save the recipe — check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '28px 28px 60px' }}>
      <Link
        href={isEdit && existing ? `/recipes/${existing.id}` : '/recipes'}
        style={{ font: "700 13px 'Manrope', sans-serif", color: 'var(--teal)' }}
      >
        ← {isEdit ? 'Back to recipe' : 'Back to recipes'}
      </Link>

      <div style={{ font: "800 24px 'Manrope', sans-serif", marginTop: 12 }}>
        {isEdit ? 'Edit recipe' : 'New recipe'}
      </div>

      <form onSubmit={handleSubmit} className="col" style={{ gap: 14, marginTop: 20 }}>
        <div className="col" style={{ gap: 6 }}>
          <label htmlFor="recipe-title" style={labelStyle}>
            Title
          </label>
          <input
            id="recipe-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Grandma's Chicken Soup"
            style={inputStyle}
          />
        </div>

        <div className="row" style={{ gap: 14, flexWrap: 'wrap' }}>
          <div className="col" style={{ gap: 6, flex: '0 0 120px' }}>
            <label htmlFor="recipe-servings" style={labelStyle}>
              Servings
            </label>
            <input
              id="recipe-servings"
              type="number"
              min={MIN_SERVINGS}
              max={MAX_SERVINGS}
              required
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
              style={inputStyle}
            />
          </div>
          <div className="col" style={{ gap: 6, flex: '1 1 160px' }}>
            <label htmlFor="recipe-time" style={labelStyle}>
              Total time <span style={{ fontWeight: 400, color: 'var(--gray)' }}>(optional)</span>
            </label>
            <input
              id="recipe-time"
              value={timeText}
              onChange={(e) => setTimeText(e.target.value)}
              placeholder="45 min"
              style={inputStyle}
            />
          </div>
        </div>

        <div className="col" style={{ gap: 6 }}>
          <label htmlFor="recipe-ingredients" style={labelStyle}>
            Ingredients <span style={{ fontWeight: 400, color: 'var(--gray)' }}>(one per line)</span>
          </label>
          <textarea
            id="recipe-ingredients"
            required
            rows={8}
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            placeholder={'500 g chicken breast\n2 cups rice\n3 cloves garlic'}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
          />
        </div>

        <div className="col" style={{ gap: 6 }}>
          <label htmlFor="recipe-steps" style={labelStyle}>
            Steps <span style={{ fontWeight: 400, color: 'var(--gray)' }}>(one per line)</span>
          </label>
          <textarea
            id="recipe-steps"
            required
            rows={6}
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            placeholder={'Sear the chicken until browned.\nAdd rice and stock, simmer 20 minutes.'}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
          />
        </div>

        {error && (
          <div style={{ font: "400 12px 'Manrope', sans-serif", color: 'oklch(50% 0.15 25)' }}>{error}</div>
        )}

        <button
          type="submit"
          disabled={saving}
          style={{
            font: "700 13px 'Manrope', sans-serif",
            background: 'var(--teal)',
            color: '#fff',
            borderRadius: 8,
            padding: '10px 16px',
            opacity: saving ? 0.7 : 1,
            alignSelf: 'flex-start',
          }}
        >
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save recipe'}
        </button>
      </form>
    </div>
  );
}
