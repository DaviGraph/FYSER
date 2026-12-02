'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { signInAction, type AuthActionState } from '@/lib/auth/actions';

const initialState: AuthActionState = {};

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '';
  const queryError = searchParams.get('error');
  const queryMessage = searchParams.get('message');
  const [state, formAction, isPending] = useActionState(signInAction, initialState);

  const errorText = state.error ?? queryError;
  const messageText = state.message ?? queryMessage;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-ink">Sign in</h1>
      <p className="mt-1 text-sm text-fyser-muted">
        Welcome back. Enter your email and password to continue.
      </p>

      {errorText && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorText}
        </div>
      )}

      {messageText && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-accent/20 bg-accent-light px-4 py-3 text-sm text-accent"
        >
          {messageText}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-ink">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-ink">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-accent hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
        >
          {isPending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-fyser-muted">
        New to FYSER?{' '}
        <Link href="/signup" className="font-medium text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-sm text-fyser-muted">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
