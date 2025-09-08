// src/components/layout/Footer.tsx
// Site footer with attribution

'use client';

export default function Footer() {
  return (
    <footer className="bg-black border-t border-green-700 p-3 text-xs text-green-500 text-center">
      © {new Date().getFullYear()} Sketchpad Retro • Inspired by Sutherlands 1963 work
    </footer>
  );
}