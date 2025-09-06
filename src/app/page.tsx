// src/app/page.tsx
'use client';

import Link from 'next/link';

/**
 * Home page with CRT-style panels linking to the simulator and the paper
 */
export default function HomePage() {
  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Simulator Panel */}
      <div className="crt-panel crt-scanlines p-6">
        <h2 className="text-green-300 text-xl mb-4">INTERACTIVE SIMULATOR</h2>
        <p className="text-green-200">
          Dive into Ivan Sutherlands Sketchpad: draw points, lines, circles, and explore constraints.
        </p>
        <Link
          href="/simulator"
          className="mt-6 inline-block border border-green-500 px-4 py-2 text-green-200 font-mono hover:bg-green-900"
        >
          Launch Simulator ↵
        </Link>
      </div>

      {/* Paper Panel */}
      <div className="crt-panel crt-scanlines p-6">
        <h2 className="text-green-300 text-xl mb-4">ORIGINAL PAPER</h2>
        <p className="text-green-200">
          Read Ivan Sutherlands groundbreaking 1963 paper on Sketchpad and its novel ideas.
        </p>
        <Link
          href="/paper"
          className="mt-6 inline-block border border-green-500 px-4 py-2 text-green-200 font-mono hover:bg-green-900"
        >
          Read Paper ↵
        </Link>
      </div>
    </div>
  );
}
