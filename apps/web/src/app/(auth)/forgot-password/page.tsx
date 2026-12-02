'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { forgotPasswordAction, type AuthActionState } from '@/lib/auth/actions';

const initialState: AuthActionState = {};

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    initialState,
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-ink">Reset password</h1>
      <p className="mt-1 text-sm text-fyser-muted">
        Enter your email address and we will send you a link to set a new password.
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

        <button
          type="submit"
          disabled={isPending}
          className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
        >
          {isPending ? 'Sending reset link...' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-fyser-muted">
        Remembered your password?{' '}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
