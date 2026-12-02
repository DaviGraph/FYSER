'use client';

import { Flag, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { REPORT_REASON_OPTIONS } from '@/lib/constants/nigeria';
import { submitReportAction } from '@/lib/reports/actions';
import { reportSchema } from '@/lib/sell/validation';

interface ReportButtonProps {
  targetType: 'product' | 'seller';
  targetId: string;
  label?: string;
}

export function ReportButton({
  targetType,
  targetId,
  label = 'Report',
}: ReportButtonProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>('counterfeit');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleOpen() {
    setOpen(true);
    setError(null);
    setRequiresAuth(false);
    setSubmitted(false);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setRequiresAuth(false);

    const parsed = reportSchema.safeParse({
      targetType,
      targetId,
      reason,
      details,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your report.');
      return;
    }

    startTransition(async () => {
      const res = await submitReportAction(parsed.data);
      if (res.requiresAuth) {
        setRequiresAuth(true);
        setError(res.error ?? 'Please sign in to submit a report.');
        return;
      }
      if (res.error) {
        setError(res.error);
        return;
      }
      setSubmitted(true);
      setDetails('');
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 rounded-full border border-fyser-border bg-transparent px-3.5 py-2 text-xs font-medium text-fyser-muted transition-colors hover:bg-[#F4F0E8] hover:text-ink"
      >
        <Flag className="h-3.5 w-3.5" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
        >
          <div className="card-fyser w-full max-w-md p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="report-dialog-title"
                  className="font-heading text-lg font-bold text-ink"
                >
                  Report {targetType === 'product' ? 'listing' : 'store'}
                </h2>
                <p className="mt-1 text-xs text-fyser-muted">
                  Tell us what is wrong so our moderation team can review it.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close report dialog"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-fyser-muted hover:bg-[#F4F0E8] hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="mt-5 space-y-4">
                <div
                  role="status"
                  className="rounded-xl border border-accent/20 bg-accent-light px-4 py-3 text-sm text-accent"
                >
                  Thank you. Your report has been submitted for review.
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-pill btn-primary w-full text-sm"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    <p>{error}</p>
                    {requiresAuth && (
                      <Link
                        href={`/login?next=${encodeURIComponent(pathname || '/')}`}
                        className="mt-2 inline-block font-semibold text-accent underline"
                      >
                        Sign in to continue →
                      </Link>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="report-reason"
                    className="block text-sm font-medium text-ink"
                  >
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    {REPORT_REASON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-details"
                    className="block text-sm font-medium text-ink"
                  >
                    Additional details (optional)
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    maxLength={1000}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share any context that helps our review..."
                    className="mt-1.5 w-full rounded-xl border border-fyser-border bg-ground px-3.5 py-2.5 text-sm text-ink placeholder:text-fyser-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="btn-pill btn-secondary px-4 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="btn-pill btn-primary px-5 text-sm disabled:opacity-60"
                  >
                    {isPending ? 'Submitting...' : 'Submit report'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
