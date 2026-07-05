'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setInfo(null);

    const supabase = createClient();

    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setSubmitting(false);
      if (error) {
        setError(error.message);
        return;
      }
      router.push('/recipes');
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp({ email, password });
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (data.session) {
      router.push('/recipes');
      router.refresh();
    } else {
      // Email confirmation is on for the project — account exists but needs
      // the confirmation link before a session is issued.
      setInfo('Account created. Check your email to confirm it, then sign in.');
      setMode('signin');
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
      }}
    >
      <div style={{ width: '100%', maxWidth: 360 }}>
        <div style={{ font: "800 20px 'Manrope', sans-serif", letterSpacing: '-.2px', marginBottom: 24 }}>
          Our Kitchen
        </div>

        <div className="row" style={{ gap: 16, marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setInfo(null);
            }}
            style={{
              font: "700 13px 'Manrope', sans-serif",
              color: mode === 'signin' ? 'var(--ink)' : 'var(--gray)',
              borderBottom: mode === 'signin' ? '2px solid var(--teal)' : '2px solid transparent',
              padding: '4px 0',
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              setInfo(null);
            }}
            style={{
              font: "700 13px 'Manrope', sans-serif",
              color: mode === 'signup' ? 'var(--ink)' : 'var(--gray)',
              borderBottom: mode === 'signup' ? '2px solid var(--teal)' : '2px solid transparent',
              padding: '4px 0',
            }}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="col" style={{ gap: 10 }}>
          <label style={{ font: "700 13px 'Manrope', sans-serif" }}>Email</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={{
              border: '1px solid var(--input-border)',
              borderRadius: 7,
              padding: '10px 12px',
              font: "400 13px 'Manrope', sans-serif",
              outline: 'none',
            }}
          />
          <label style={{ font: "700 13px 'Manrope', sans-serif", marginTop: 4 }}>Password</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            style={{
              border: '1px solid var(--input-border)',
              borderRadius: 7,
              padding: '10px 12px',
              font: "400 13px 'Manrope', sans-serif",
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={submitting}
            style={{
              marginTop: 6,
              font: "700 13px 'Manrope', sans-serif",
              background: 'var(--teal)',
              color: '#fff',
              borderRadius: 8,
              padding: '10px 16px',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
          {error && (
            <div style={{ font: "400 12px 'Manrope', sans-serif", color: 'oklch(50% 0.15 25)' }}>{error}</div>
          )}
          {info && (
            <div style={{ font: "400 12px 'Manrope', sans-serif", color: 'var(--teal-text)' }}>{info}</div>
          )}
        </form>
      </div>
    </div>
  );
}
