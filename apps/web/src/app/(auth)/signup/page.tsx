'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signUpAction, type AuthActionState } from '@/lib/auth/actions';

const initialState: AuthActionState = {};

export default function SignUpPage() {
  const [state, formAction, isPending] = useActionState(signUpAction, initialState);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-ink">Create account</h1>
      <p className="mt-1 text-sm text-fyser-muted">
        Join FYSER to save items, message sellers, or open your store.
      </p>

      {state.error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      )}

      {state.message && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-accent/20 bg-accent-light px-4 py-3 text-sm text-accent"
        >
          {state.message}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-ink">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            placeholder="Adaeze Okafor"
          />
        </div>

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
          <label htmlFor="password" className="block text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            placeholder="At least 8 characters"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-ink">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            placeholder="Re-enter password"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
        >
          {isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-fyser-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
