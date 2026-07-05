import Link from 'next/link';
import Image from 'next/image';
import type { Recipe } from '@/lib/types';

const JUST_ADDED_WINDOW_MS = 1000 * 60 * 60 * 24;

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const initial = recipe.title.trim().charAt(0).toUpperCase() || '?';
  const isJustAdded = Date.now() - new Date(recipe.created_at).getTime() < JUST_ADDED_WINDOW_MS;

  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="col card-hover"
      style={{
        gap: 10,
        padding: 14,
        border: '1px solid var(--border)',
        borderRadius: 10,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 100,
          borderRadius: 6,
          overflow: 'hidden',
          background: isJustAdded ? 'var(--teal-tint)' : 'var(--avatar-gray-bg)',
          color: isJustAdded ? 'var(--teal-text)' : 'var(--avatar-gray-text)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          font: "800 26px 'Manrope', sans-serif",
        }}
      >
        {recipe.image_url ? (
          <Image src={recipe.image_url} alt="" fill style={{ objectFit: 'cover' }} />
        ) : (
          initial
        )}
      </div>
      <div className="col" style={{ gap: 4 }}>
        <div style={{ font: "700 14.5px 'Manrope', sans-serif" }}>{recipe.title}</div>
        {recipe.total_time_text && (
          <div style={{ font: "400 11.5px 'Manrope', sans-serif", color: 'var(--gray)' }}>
            {recipe.total_time_text}
          </div>
        )}
        {isJustAdded && (
          <div
            style={{
              background: 'var(--teal-tint)',
              color: 'var(--teal-text)',
              font: "700 10.5px 'Manrope', sans-serif",
              borderRadius: 999,
              padding: '3px 9px',
              width: 'fit-content',
            }}
          >
            Just added
          </div>
        )}
      </div>
    </Link>
  );
}
