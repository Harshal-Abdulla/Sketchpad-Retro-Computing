"use client";

export default function ChapterPage({ title, content }: { title: string; content: string }) {
  return (
    <div className="rounded-2xl bg-black/60 ring-1 ring-green-500/30 shadow-lg p-6">
      <h1 className="font-mono text-2xl tracking-wider text-neon-green uppercase mb-4">
        {title}
      </h1>
      <p className="font-sans text-base leading-relaxed whitespace-pre-line">
        {content}
      </p>
    </div>
  );
}
