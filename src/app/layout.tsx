// src/app/layout.tsx
// Root layout with skip link, header, footer, and global styles.

import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sketchpad Simulator',
  description: "Interactive recreation of Sutherland's 1963 Sketchpad",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="flex flex-col min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only p-2">
          Skip to main content
        </a>
        <Header />
        <main id="main" className="flex-grow bg-black text-green-400 overflow-hidden">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}