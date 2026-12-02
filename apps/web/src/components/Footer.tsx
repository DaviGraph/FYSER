import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-fyser-border bg-ground">
      <div className="mx-auto max-w-7xl px-4 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Link href="/" className="font-heading text-lg font-bold text-ink">
            FYSER
          </Link>
          <p className="mt-1 text-sm text-fyser-muted">
            Showcase · Discover · Connect · Trade across Nigeria.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-fyser-muted">
          <Link href="/shop" className="hover:text-ink transition-colors">
            Shop
          </Link>
          <Link href="/sell" className="hover:text-ink transition-colors">
            Start selling
          </Link>
          <Link href="/terms" className="hover:text-ink transition-colors">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-ink transition-colors">
            Privacy
          </Link>
          <Link href="/login" className="hover:text-ink transition-colors">
            Sign in
          </Link>
        </nav>

        <p className="text-xs text-fyser-muted">
          © {new Date().getFullYear()} FYSER Marketplace. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
