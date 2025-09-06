'use client';
import Link from "next/link";

export default function PaperIndex() {
  const chapters = [
    { slug: "introduction", title: "INTRODUCTION" },
    { slug: "history-of-sketchpad", title: "HISTORY OF SKETCHPAD" },
    { slug: "ring-structure", title: "RING STRUCTURE" },
    { slug: "light-pen", title: "LIGHT PEN" },
    { slug: "display-generation", title: "DISPLAY GENERATION" },
    { slug: "recursive-functions", title: "RECURSIVE FUNCTIONS" },
    { slug: "copy-function", title: "BUILDING A DRAWING, THE COPY FUNCTION" },
    { slug: "constraint-satisfaction", title: "CONSTRAINT SATISFACTION" },
    { slug: "examples-conclusions", title: "EXAMPLES AND CONCLUSIONS" },
  ];

  return (
    <div className="rounded-2xl bg-black/60 ring-1 ring-[var(--grid-ring)] shadow-lg p-6">
      <h1 className="font-mono text-2xl tracking-wider text-green-400 mb-4">
        Sketchpad Paper (1963) — Table of Contents
      </h1>
      <ul className="space-y-3">
        {chapters.map((c) => (
          <li key={c.slug} className="font-mono">
            <Link
              href={`/paper/${c.slug}`}
              className="text-green-400 hover:underline underline-offset-4"
            >
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
