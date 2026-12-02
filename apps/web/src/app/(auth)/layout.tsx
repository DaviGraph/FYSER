import Link from 'next/link';

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="font-heading text-2xl font-bold tracking-tight text-ink hover:text-accent transition-colors"
          >
            FYSER
          </Link>
        </div>
        <div className="card-fyser p-6 sm:p-8 shadow-sm">{children}</div>
      </div>
    </div>
  );
}
