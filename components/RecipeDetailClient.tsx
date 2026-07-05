'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { scaleAmount, formatQty, clampServings } from '@/lib/scaling';
import { addIngredientToShopping } from '@/lib/shoppingActions';
import { deleteRecipe } from '@/lib/recipeMutations';
import type { RecipeWithDetails } from '@/lib/types';

function lastWord(title: string) {
  const words = title.trim().split(/\s+/);
  return words[words.length - 1];
}

export default function RecipeDetailClient({ recipe }: { recipe: RecipeWithDetails }) {
  const router = useRouter();
  const [servings, setServings] = useState(recipe.base_servings);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [addedAllFlash, setAddedAllFlash] = useState(false);
  const [currentStep, setCurrentStep] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  async function handleDelete() {
    if (deleting) return;
    if (!window.confirm(`Delete "${recipe.title}"? This can't be undone.`)) return;
    setDeleting(true);
    try {
      await deleteRecipe(recipe.id);
      router.push('/recipes');
      router.refresh();
    } catch {
      setDeleting(false);
      window.alert("Couldn't delete the recipe — check your connection and try again.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function requestWakeLock() {
      if (!('wakeLock' in navigator)) return;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          sentinel.release();
        } else {
          wakeLockRef.current = sentinel;
        }
      } catch {
        // Wake lock isn't available in this context — cooking view still works.
      }
    }

    requestWakeLock();

    return () => {
      cancelled = true;
      wakeLockRef.current?.release();
      wakeLockRef.current = null;
    };
  }, []);

  const sourceLabel = lastWord(recipe.title);

  async function handleAddOne(ingredientId: string, name: string, base: number | null, unit: string | null) {
    if (addedId === ingredientId) return;
    setAddedId(ingredientId);
    const amount = scaleAmount(base ?? 0, recipe.base_servings, servings);
    await addIngredientToShopping(name, amount, unit ?? '', sourceLabel);
    setTimeout(() => setAddedId(null), 900);
  }

  async function handleAddAll() {
    if (addedAllFlash) return;
    setAddedAllFlash(true);
    await Promise.all(
      recipe.ingredients.map((ing) => {
        const amount = scaleAmount(ing.amount ?? 0, recipe.base_servings, servings);
        return addIngredientToShopping(ing.name, amount, ing.unit ?? '', sourceLabel);
      })
    );
    setTimeout(() => setAddedAllFlash(false), 1100);
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '28px 28px 60px' }}>
      <div className="between" style={{ flexWrap: 'wrap', gap: 8 }}>
        <Link
          href="/recipes"
          style={{ font: "700 13px 'Manrope', sans-serif", color: 'var(--teal)', width: 'fit-content', display: 'inline-block' }}
        >
          ← Back to recipes
        </Link>
        <div className="row" style={{ gap: 14 }}>
          <Link
            href={`/recipes/${recipe.id}/edit`}
            style={{ font: "700 12px 'Manrope', sans-serif", color: 'var(--teal)' }}
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{ font: "600 12px 'Manrope', sans-serif", color: 'var(--gray)' }}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="between" style={{ marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ font: "800 24px 'Manrope', sans-serif" }}>{recipe.title}</div>
        {recipe.source_domain && (
          <div style={{ font: "400 12px 'Manrope', sans-serif", color: 'var(--gray)' }}>
            via {recipe.source_domain}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 32, marginTop: 20, flexWrap: 'wrap' }}>
        <div className="col" style={{ gap: 14, flex: '1 1 320px', minWidth: 280 }}>
          <div className="between">
            <div style={{ font: "700 13px 'Manrope', sans-serif" }}>Servings</div>
            <div className="row" style={{ gap: 10 }}>
              <button
                onClick={() => setServings((s) => clampServings(s - 1))}
                className="tap-expand"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: '1px solid var(--teal)',
                  color: 'var(--teal)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  font: "700 14px sans-serif",
                }}
                aria-label="Decrease servings"
              >
                –
              </button>
              <div style={{ font: "800 14px 'Manrope', sans-serif", minWidth: 14, textAlign: 'center' }}>
                {servings}
              </div>
              <button
                onClick={() => setServings((s) => clampServings(s + 1))}
                className="tap-expand"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: '1px solid var(--teal)',
                  color: 'var(--teal)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  font: "700 14px sans-serif",
                }}
                aria-label="Increase servings"
              >
                +
              </button>
            </div>
          </div>

          <div className="between">
            <div style={{ font: "700 13px 'Manrope', sans-serif" }}>Ingredients</div>
            <button
              onClick={handleAddAll}
              style={{
                font: "700 11px 'Manrope', sans-serif",
                color: 'var(--teal-text)',
                border: '1px solid var(--teal)',
                borderRadius: 6,
                padding: '4px 10px',
              }}
            >
              {addedAllFlash ? 'Added ✓' : 'Add all'}
            </button>
          </div>

          <div className="col">
            {recipe.ingredients.map((ing) => (
              <div
                key={ing.id}
                className="between"
                style={{ padding: '8px 0', borderBottom: '1px solid var(--hairline)' }}
              >
                <div style={{ font: "500 13px 'Manrope', sans-serif" }}>{ing.name}</div>
                <div className="row" style={{ gap: 10 }}>
                  <div style={{ font: "600 12px 'Manrope', sans-serif", color: 'var(--gray)' }}>
                    {formatQty(scaleAmount(ing.amount ?? 0, recipe.base_servings, servings), ing.unit)}
                  </div>
                  <button
                    onClick={() => handleAddOne(ing.id, ing.name, ing.amount, ing.unit)}
                    className="tap-expand"
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 5,
                      border: '1px solid var(--stepper-border)',
                      color: 'var(--teal)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      font: "700 13px sans-serif",
                    }}
                    aria-label={`Add ${ing.name} to shopping list`}
                  >
                    {addedId === ing.id ? '✓' : '+'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col" style={{ gap: 14, flex: '1 1 320px', minWidth: 280 }}>
          <div className="between">
            <div style={{ font: "700 13px 'Manrope', sans-serif" }}>Steps</div>
            <div
              style={{
                background: 'var(--teal-tint)',
                color: 'var(--teal-text)',
                font: "700 10.5px 'Manrope', sans-serif",
                borderRadius: 999,
                padding: '3px 9px',
              }}
            >
              Screen stays on
            </div>
          </div>
          <div className="col" style={{ gap: 8 }}>
            {recipe.steps.map((step, i) => {
              const isCurrent = currentStep === i;
              return (
                <div
                  key={step.id}
                  onClick={() => setCurrentStep(isCurrent ? null : i)}
                  className="row"
                  style={{
                    gap: 12,
                    padding: 11,
                    borderRadius: 8,
                    background: isCurrent ? 'var(--teal-tint)' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 5,
                      flex: 'none',
                      background: 'var(--teal)',
                      color: '#fff',
                      font: "700 11px sans-serif",
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {i + 1}
                  </div>
                  <div style={{ font: `${isCurrent ? 600 : 400} 13.5px/1.5 'Manrope', sans-serif` }}>
                    {step.text}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
