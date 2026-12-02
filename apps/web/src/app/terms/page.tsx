import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — FYSER',
  description: 'FYSER Marketplace Terms of Service (draft, needs legal review).',
  openGraph: {
    title: 'Terms of Service — FYSER',
    description: 'FYSER Marketplace Terms of Service (draft, needs legal review).',
  },
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="card-fyser p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fyser-border pb-4">
          <h1 className="font-heading text-3xl font-bold text-ink">
            Terms of Service
          </h1>
          <span className="rounded-full bg-tint-warm px-3 py-1 text-xs font-semibold text-ink">
            Draft, needs legal review
          </span>
        </div>

        <p className="text-sm text-fyser-muted leading-relaxed">
          This document is a placeholder draft for FYSER Marketplace and requires
          formal legal review before production launch.
        </p>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-ink">
            1. Marketplace Role
          </h2>
          <p className="text-sm text-fyser-muted leading-relaxed">
            FYSER provides a platform connecting independent buyers and sellers
            across Nigeria. Sellers are responsible for the accuracy, legality,
            and fulfilment of their listed items.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-ink">
            2. Accounts &amp; Seller Verification
          </h2>
          <p className="text-sm text-fyser-muted leading-relaxed">
            Users must provide accurate information and maintain account
            security. Business sellers may submit verification documents for
            review. FYSER reserves the right to suspend accounts or remove
            listings that violate marketplace policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-ink">
            3. Orders &amp; Payments
          </h2>
          <p className="text-sm text-fyser-muted leading-relaxed">
            All prices are denominated in Nigerian Naira (NGN). Order totals and
            platform service fees are calculated server-side during checkout.
          </p>
        </section>

        <div className="pt-4 border-t border-fyser-border flex gap-4 text-sm">
          <Link href="/privacy" className="text-accent font-medium hover:underline">
            Privacy Policy →
          </Link>
          <Link href="/shop" className="text-fyser-muted hover:text-ink">
            Return to shop
          </Link>
        </div>
      </div>
    </main>
  );
}
