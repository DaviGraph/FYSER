import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { CartProvider } from '@/components/cart/CartProvider';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

export const metadata: Metadata = {
  title: 'FYSER — Nigeria Marketplace',
  description:
    'General-purpose marketplace for creators, independent sellers, and businesses.',
  openGraph: {
    title: 'FYSER — Nigeria Marketplace',
    description:
      'General-purpose marketplace for creators, independent sellers, and businesses.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-ground text-ink font-body antialiased selection:bg-accent-light selection:text-accent min-h-screen flex flex-col">
        <CartProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
