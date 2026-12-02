import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — FYSER',
  description: 'FYSER Marketplace Privacy Policy (draft, needs legal review).',
  openGraph: {
    title: 'Privacy Policy — FYSER',
    description: 'FYSER Marketplace Privacy Policy (draft, needs legal review).',
  },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="card-fyser p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fyser-border pb-4">
          <h1 className="font-heading text-3xl font-bold text-ink">
            Privacy Policy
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
            1. Information We Collect
          </h2>
          <p className="text-sm text-fyser-muted leading-relaxed">
            We collect account details (name, email, phone, location), delivery
            addresses, order records, messages between buyers and sellers, and
            seller verification documents.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-ink">
            2. How We Use Information
          </h2>
          <p className="text-sm text-fyser-muted leading-relaxed">
            Your information is used to process orders, facilitate buyer–seller
            communication, verify seller accounts, and prevent fraud or abuse.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-ink">
            3. Data Access &amp; Security
          </h2>
          <p className="text-sm text-fyser-muted leading-relaxed">
            Private records such as delivery addresses, phone numbers, and seller
            verification documents are protected by row-level access controls and
            are never exposed in public marketplace views.
          </p>
        </section>

        <div className="pt-4 border-t border-fyser-border flex gap-4 text-sm">
          <Link href="/terms" className="text-accent font-medium hover:underline">
            Terms of Service →
          </Link>
          <Link href="/shop" className="text-fyser-muted hover:text-ink">
            Return to shop
          </Link>
        </div>
      </div>
    </main>
  );
}
