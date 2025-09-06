// src/components/layout/Header.tsx
// Site header with navigation

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const path = usePathname();
  const active = (p: string) => path === p ? 'text-green-200 font-bold' : 'text-green-400';

  return (
    <header className="bg-black border-b border-green-700 p-4 flex justify-between items-center">
      <Link href="/" className="text-2xl font-bold text-green-400">
        SKETCHPAD
      </Link>
      <nav className="space-x-4">
        <Link href="/" className={active('/')}>HOME</Link>
        <Link href="/simulator" className={active('/simulator')}>SIMULATOR</Link>
        <Link href="/paper" className={active('/paper')}>PAPER</Link>
      </nav>
    </header>
  );
}
