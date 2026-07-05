'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ExtractedRecipe } from '@/lib/types';

type Stage = 'idle' | 'parsing' | 'done' | 'error';

export default function ImportPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [error, setError] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<{ recipe: ExtractedRecipe; sourceUrl: string } | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  async function startExtract() {
    if (stage === 'parsing' || !url) return;
    setStage('parsing');
    setError(null);

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong');
        setStage('error');
        return;
      }

      setExtracted({ recipe: data.recipe, sourceUrl: data.sourceUrl });
      setStage('done');
    } catch {
      setError('Could not reach the import service');
      setStage('error');
    }
  }

  async function addImportedRecipe() {
    if (!extracted || justAdded) return;
    setJustAdded(true);

    await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(extracted),
    });

    router.refresh();
    setTimeout(() => {
      onClose();
    }, 900);
  }

  const extractLabel = stage === 'parsing' ? 'Parsing…' : stage === 'done' ? 'Extracted ✓' : 'Extract';

  return (
    <div
      style={{
        marginTop: 16,
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 16,
        background: 'var(--teal-tint-faint)',
      }}
    >
      <div style={{ font: "700 13px 'Manrope', sans-serif", marginBottom: 8 }}>Paste a recipe link</div>
      <div className="row" style={{ gap: 8 }}>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          style={{
            flex: 1,
            border: '1px solid var(--input-border)',
            borderRadius: 7,
            padding: '9px 12px',
            font: "400 13px 'Manrope', sans-serif",
            outline: 'none',
          }}
        />
        <button
          onClick={startExtract}
          style={{
            font: "700 12.5px 'Manrope', sans-serif",
            background: 'var(--teal)',
            color: '#fff',
            borderRadius: 7,
            padding: '9px 16px',
            whiteSpace: 'nowrap',
          }}
        >
          {extractLabel}
        </button>
      </div>

      {stage === 'error' && error && (
        <div style={{ marginTop: 10, font: "400 12px 'Manrope', sans-serif", color: 'oklch(50% 0.15 25)' }}>
          {error}
        </div>
      )}

      {stage === 'done' && extracted && (
        <div style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div style={{ font: "700 13px 'Manrope', sans-serif" }}>
            {extracted.recipe.title} <span style={{ color: 'var(--teal)' }}>✓</span>
          </div>
          <div style={{ font: "400 11.5px 'Manrope', sans-serif", color: 'var(--gray)', marginTop: 2 }}>
            {extracted.recipe.sourceDomain} · {extracted.recipe.ingredients.length} ingredients ·{' '}
            {extracted.recipe.steps.length} steps found
          </div>
          <button
            onClick={addImportedRecipe}
            style={{
              marginTop: 10,
              width: '100%',
              textAlign: 'center',
              font: "700 12.5px 'Manrope', sans-serif",
              background: 'var(--teal-tint)',
              color: 'var(--teal-text)',
              borderRadius: 7,
              padding: 9,
            }}
          >
            {justAdded ? 'Added ✓' : 'Add to My Recipes'}
          </button>
        </div>
      )}
    </div>
  );
}
