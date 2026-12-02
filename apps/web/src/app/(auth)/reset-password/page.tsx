'use client';

import { useActionState } from 'react';
import { resetPasswordAction, type AuthActionState } from '@/lib/auth/actions';

const initialState: AuthActionState = {};

export default function ResetPasswordPage() {
  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    initialState,
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-ink">Set a new password</h1>
      <p className="mt-1 text-sm text-fyser-muted">
        Choose a strong password for your FYSER account.
      </p>

      {state.error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-ink">
            New password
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
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
            placeholder="Re-enter new password"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-pill btn-primary w-full text-sm disabled:opacity-60"
        >
          {isPending ? 'Updating password...' : 'Update password'}
        </button>
      </form>
    </div>
  );
}
