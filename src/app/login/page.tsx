'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId: loginId.trim(), password }),
      });

      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };

      if (!res.ok) {
        setError(data.error || 'Invalid Login ID or Password.');
        setLoading(false);
        return;
      }

      router.push('/owner');
      router.refresh();
    } catch {
      setError('Unable to reach server. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-obsidian flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-crimson/10 blur-3xl" />

      <div className="relative w-full max-w-md space-y-6">
        {/* Brand Identity */}
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-crimson to-crimsonDark text-white flex items-center justify-center font-display font-bold text-xl tracking-wider shadow-lg border border-goldVolt/40">
              BULL
            </div>
            <div className="text-left">
              <div className="font-display text-xl font-bold tracking-wide text-white uppercase leading-none">
                THE BULL <span className="text-crimson">FITNESS</span>
              </div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-goldVolt font-bold mt-1">
                Chanakyapuri • Sehore
              </div>
            </div>
          </Link>
        </div>

        {/* Login Card */}
        <div className="bg-charcoal rounded-3xl p-6 sm:p-8 border border-crimson/40 shadow-2xl">
          <div className="mb-6">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-goldVolt">
              Owner Lead &amp; Trial Tracker
            </span>
            <h1 className="font-display text-3xl font-bold uppercase text-white mt-1">
              Owner Login
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Sign in with your gym administrator credentials to access the member pipeline.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-id"
                className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-1.5"
              >
                Login ID
              </label>
              <input
                id="login-id"
                name="loginId"
                type="text"
                required
                autoComplete="username"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Enter Owner Login ID"
                className="w-full px-4 py-3 rounded-xl bg-obsidian border border-white/15 text-white focus:border-crimson outline-none text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                className="w-full px-4 py-3 rounded-xl bg-obsidian border border-white/15 text-white focus:border-crimson outline-none text-sm"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-crimson/15 border border-crimson/40 text-xs font-semibold text-crimson"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-crimson hover:bg-crimsonDark disabled:opacity-60 text-white font-extrabold py-3.5 rounded-xl crimson-glow transition-all text-sm uppercase tracking-wider mt-2"
            >
              {loading ? 'Signing In...' : 'Sign In to Dashboard →'}
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-gray-400 hover:text-goldVolt transition-colors"
          >
            ← Back to The Bull Fitness Website
          </Link>
        </div>
      </div>
    </main>
  );
}
