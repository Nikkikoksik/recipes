'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        padding: 28,
        textAlign: 'center',
      }}
    >
      <div style={{ font: "800 18px 'Manrope', sans-serif" }}>Something went wrong</div>
      <div style={{ font: "400 13px 'Manrope', sans-serif", color: 'var(--gray)', maxWidth: 380 }}>
        The kitchen hit a snag — it&apos;s usually temporary. Try again, and if it keeps
        happening check your connection.
      </div>
      <button
        onClick={reset}
        style={{
          font: "700 13px 'Manrope', sans-serif",
          background: 'var(--teal)',
          color: '#fff',
          borderRadius: 8,
          padding: '10px 16px',
        }}
      >
        Try again
      </button>
    </div>
  );
}
