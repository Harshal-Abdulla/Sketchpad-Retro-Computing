// src/lib/simulator/geometryUtils.ts

export interface Vec2 {
  x: number;
  y: number;
}

// Squared distance between two points (avoids sqrt for speed)
export function dist2(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

// Find the closest point on segment AB to point P
export function closestPointOnSeg(start: Vec2, end: Vec2, point: Vec2): Vec2 {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return { ...start };
  const t = ((point.x - start.x) * dx + (point.y - start.y) * dy) / len2;
  const u = Math.max(0, Math.min(1, t));
  return { x: start.x + u * dx, y: start.y + u * dy };
}

// Snap to the nearest existing point within radius r
export function findSnapPoint(
  points: Vec2[],
  x: number,
  y: number,
  radius: number
): Vec2 | null {
  let best: Vec2 | null = null;
  let bestDist2 = radius * radius;
  for (const pt of points) {
    const d2 = dist2(pt, { x, y });
    if (d2 <= bestDist2) {
      bestDist2 = d2;
      best = pt;
    }
  }
  return best;
}

// Snap to the closest spot on any segment within radius r
export function snapToSegment(
  segments: { A: Vec2; B: Vec2 }[],
  x: number,
  y: number,
  radius: number
): Vec2 | null {
  let best: Vec2 | null = null;
  let bestDist2 = radius * radius;
  for (const { A, B } of segments) {
    const proj = closestPointOnSeg(A, B, { x, y });
    const d2 = dist2(proj, { x, y });
    if (d2 <= bestDist2) {
      bestDist2 = d2;
      best = proj;
    }
  }
  return best;
}

// Snap to the nearest point on any circle edge within radius r
export function snapToCircle(
  circles: { center: Vec2; radius: number }[],
  x: number,
  y: number,
  radius: number
): Vec2 | null {
  let best: Vec2 | null = null;
  let bestDiff = radius;
  for (const { center, radius: r } of circles) {
    const dx = x - center.x;
    const dy = y - center.y;
    const d = Math.hypot(dx, dy);
    const diff = Math.abs(d - r);
    if (diff <= bestDiff && d > 0) {
      bestDiff = diff;
      best = {
        x: center.x + (dx / d) * r,
        y: center.y + (dy / d) * r,
      };
    }
  }
  return best;
}

/**
 * Intersection helpers
 * (You can replace these stubs with more robust implementations if needed)
 */

// line–line intersection on segments AB and CD
export function intersectSegSeg(
  A: Vec2,
  B: Vec2,
  C: Vec2,
  D: Vec2
): Vec2 | null {
  const cross = (u: Vec2, v: Vec2) => u.x * v.y - u.y * v.x;
  const r = { x: B.x - A.x, y: B.y - A.y };
  const s = { x: D.x - C.x, y: D.y - C.y };
  const denom = cross(r, s);
  if (denom === 0) return null;
  const u_num = cross({ x: C.x - A.x, y: C.y - A.y }, r);
  const t_num = cross({ x: C.x - A.x, y: C.y - A.y }, s);
  const u = u_num / denom;
  const t = t_num / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { x: A.x + t * r.x, y: A.y + t * r.y };
  }
  return null;
}

// line–circle intersections
export function intersectLineCircle(
  A: Vec2,
  B: Vec2,
  C: Vec2,
  r: number
): Vec2[] {
  const d = { x: B.x - A.x, y: B.y - A.y };
  const f = { x: A.x - C.x, y: A.y - C.y };
  const a = d.x * d.x + d.y * d.y;
  const b = 2 * (f.x * d.x + f.y * d.y);
  const c = f.x * f.x + f.y * f.y - r * r;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return [];
  const t1 = (-b + Math.sqrt(disc)) / (2 * a);
  const t2 = (-b - Math.sqrt(disc)) / (2 * a);
  const res: Vec2[] = [];
  if (t1 >= 0 && t1 <= 1) res.push({ x: A.x + t1 * d.x, y: A.y + t1 * d.y });
  if (t2 >= 0 && t2 <= 1) res.push({ x: A.x + t2 * d.x, y: A.y + t2 * d.y });
  return res;
}

// circle–circle intersections
export function intersectCircleCircle(
  C0: Vec2,
  r0: number,
  C1: Vec2,
  r1: number
): Vec2[] {
  const dx = C1.x - C0.x;
  const dy = C1.y - C0.y;
  const d = Math.hypot(dx, dy);
  if (d > r0 + r1 || d < Math.abs(r0 - r1) || d === 0) return [];
  const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d);
  const h = Math.sqrt(r0 * r0 - a * a);
  const xm = C0.x + (a * dx) / d;
  const ym = C0.y + (a * dy) / d;
  const rx = -(dy * (h / d));
  const ry = dx * (h / d);
  return [
    { x: xm + rx, y: ym + ry },
    { x: xm - rx, y: ym - ry },
  ];
}

/** Gather all intersection points from the current primitives */
export function findIntersections(
  lines: { A: Vec2; B: Vec2 }[],
  circles: { center: Vec2; radius: number }[]
): Vec2[] {
  const pts: Vec2[] = [];

  // segment-segment
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const p = intersectSegSeg(lines[i].A, lines[i].B, lines[j].A, lines[j].B);
      if (p) pts.push(p);
    }
  }

  // line-circle
  for (const l of lines) {
    for (const c of circles) {
      pts.push(...intersectLineCircle(l.A, l.B, c.center, c.radius));
    }
  }

  // circle-circle
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      pts.push(...intersectCircleCircle(
        circles[i].center, circles[i].radius,
        circles[j].center, circles[j].radius
      ));
    }
  }

  return pts;
}
