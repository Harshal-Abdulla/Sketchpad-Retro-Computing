# Sketchpad Retro Computing — Modern Re-implementation of Sutherland’s **Sketchpad (1963)**

Short, academic, and practical. This repo recreates the core ideas of Ivan E. Sutherland’s **Sketchpad**—direct manipulation drawing, **constraints**, and reusable **symbols/instances**—in a clean Next.js + React + TypeScript codebase that’s easy to read and extend.

---

## Repository

```bash
git clone https://gitlab.cs.nuim.ie/barak-proj-2024/sketchpad-retro.git
cd sketchpad-retro
```

---

## Quick Start

```bash
# Requirements: Node 18+ (or 20+), npm
npm install
npm run dev          # launches dev server (Next.js 14.x)
# open the printed URL (usually http://localhost:3000)

# Production build (optional)
npm run build
```

---

## What’s Inside (high-level)

```
src/
├─ app/                        # Next.js App Router UI
│  └─ paper/                   # Short pages on Sketchpad’s history & concepts
├─ components/                 # UI pieces (toolbars, panels)
├─ lib/
│  └─ simulator/               # Core drawing/constraint engine
│     ├─ constraints/          # Parallel, perpendicular, equal length, etc.
│     ├─ geometry/             # Intersections, projections, distances
│     ├─ solver/               # Lightweight relaxation + ordered updates
│     ├─ types/                # models.ts, geometry.ts, state.ts, constraint.ts
│     ├─ historyManager.ts     # undo/redo
│     ├─ instanceManager.ts    # symbols/instances + attachers
│     └─ storageManager.ts     # save/load
public/
└─ UCAM-CL-TR-574.pdf          # Sutherland thesis (digitized)
```

*(Folder names taken from the current repo—keep modules small and well-commented.)*

---

## Features (concise)

* **Draw**: points, lines, circles with snapping (endpoints, intersections).
* **Constrain**: parallel, perpendicular, equal length, point-on-line/circle, horizontal/vertical; quick “rectify” pass.
* **Solve**: pragmatic **relaxation** loop; when possible, a one-pass ordered update for fast exact results.
* **Symbols/Instances**: define once, place many; **attachers** make wiring and pattern-building easy.
* **History & Persistence**: deterministic undo/redo; export/import via storage manager.
* **Simple UX**: selection/move tools, constraint panel, save/load dialog.

> Suggested keys: `V` Select/Move · `P` Point · `L` Line · `C` Circle · `G` Constrain · `Del` Delete · `Ctrl/⌘+Z` Undo.

---

## Historical Notes (why this matters)

* **Sketchpad (1963)** pioneered drawing **directly on a display** (with a light pen), storing **topology** (what is connected to what), and enforcing **constraints** so pictures remain “correct” as you edit.
* It introduced reusable **symbols/instances** whose master definition updates all copies—an idea that influenced later **object-oriented** design.
* These concepts underpin modern CAD, vector graphics, and much of today’s GUI thinking.

For the primary source, see **Sutherland, I. E., “Sketchpad: A Man–Machine Graphical Communication System”** (PhD thesis). A digitized copy is included at `public/UCAM-CL-TR-574.pdf`.

---

## Design Principles

* **Clarity over cleverness** — short files, straightforward functions, generous comments.
* **Composable pieces** — constraints and instances snap together like LEGO.
* **Pedagogical** — the code is meant to be read, modified, and demoed.

---

## Roadmap (nice-to-have)

* More constraints (tangent, equal angle, fixed radius), richer snapping, grouped transforms, export to clean SVG/PNG.

---

## Contributing

1. Open an issue/PR with a focused change.
2. Prefer clear naming, tests for geometry/constraints, and a short GIF for UI tweaks.
3. Add or update a tiny example when introducing a new constraint or tool.

---

## License

MIT — use freely, cite the thesis, and share improvements.
