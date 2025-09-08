// src/lib/simulator/constraints/directSolver.ts
// Exact solver for simple constraints (horizontal, vertical, equalLength).

import type { DrawingState } from '../types/state';
import type { Constraint } from '../types/constraint';

export function solveDirect(
  state: DrawingState,
  constraints: Constraint[]
): DrawingState {
  // Make a shallow copy of points so we never mutate the original state
  const s = { ...state, points: state.points.map(p => ({ ...p })) };

  for (const constraint of constraints) {
    if (constraint.type === 'horizontal') {
      // Keep both points at the same Y coordinate
      const [idA, idB] = constraint.targets;
      const pointA = s.points.find(p => p.id === idA);
      const pointB = s.points.find(p => p.id === idB);
      if (pointA && pointB) pointB.y = pointA.y;
    } else if (constraint.type === 'vertical') {
      // Keep both points at the same X coordinate
      const [idA, idB] = constraint.targets;
      const pointA = s.points.find(p => p.id === idA);
      const pointB = s.points.find(p => p.id === idB);
      if (pointA && pointB) pointB.x = pointA.x;
    } else if (constraint.type === 'fixedDistance') {
      // Keep two points at a fixed distance apart
      const [idA, idB] = constraint.targets;
      const pointA = s.points.find(p => p.id === idA);
      const pointB = s.points.find(p => p.id === idB);
      if (pointA && pointB) {
        const dx = pointB.x - pointA.x;
        const dy = pointB.y - pointA.y;
        const currentDist = Math.hypot(dx, dy);
        if (currentDist !== 0) {
          const error = currentDist - constraint.distance;
          const ux = dx / currentDist;
          const uy = dy / currentDist;
          // Move each point half the error
          pointA.x +=  0.5 * ux *  error;
          pointA.y +=  0.5 * uy *  error;
          pointB.x += -0.5 * ux *  error;
          pointB.y += -0.5 * uy *  error;
        }
      }
    } else if (constraint.type === 'equalLength') {
      // Make two segments the same length by scaling the second to match the first
      const [segAId, segBId] = constraint.targets;
      const segA = state.lines.find(l => l.id === segAId);
      const segB = state.lines.find(l => l.id === segBId);
      if (segA && segB) {
        const aStart = s.points.find(p => p.id === segA.startPointId);
        const aEnd = s.points.find(p => p.id === segA.endPointId);
        const bStart = s.points.find(p => p.id === segB.startPointId);
        const bEnd = s.points.find(p => p.id === segB.endPointId);
        if (aStart && aEnd && bStart && bEnd) {
          const lenA = Math.hypot(aEnd.x - aStart.x, aEnd.y - aStart.y);
          const lenB = Math.hypot(bEnd.x - bStart.x, bEnd.y - bStart.y);
          if (lenB > 0 && lenA > 0) {
            // Scale B segment to match A's length, keeping bStart fixed
            const scale = lenA / lenB;
            bEnd.x = bStart.x + (bEnd.x - bStart.x) * scale;
            bEnd.y = bStart.y + (bEnd.y - bStart.y) * scale;
          }
        }
      }
    } else if (constraint.type === 'parallel') {
      // Make two segments parallel by rotating the second to match the first's angle
      const [segAId, segBId] = constraint.targets;
      const segA = state.lines.find(l => l.id === segAId);
      const segB = state.lines.find(l => l.id === segBId);
      if (segA && segB) {
        const aStart = s.points.find(p => p.id === segA.startPointId);
        const aEnd = s.points.find(p => p.id === segA.endPointId);
        const bStart = s.points.find(p => p.id === segB.startPointId);
        const bEnd = s.points.find(p => p.id === segB.endPointId);
        if (aStart && aEnd && bStart && bEnd) {
          const dxA = aEnd.x - aStart.x, dyA = aEnd.y - aStart.y;
          const dxB = bEnd.x - bStart.x, dyB = bEnd.y - bStart.y;
          const lenB = Math.hypot(dxB, dyB);
          if (lenB > 0) {
            const angleA = Math.atan2(dyA, dxA);
            // Set bEnd to be at same angle as a, same length as before
            bEnd.x = bStart.x + lenB * Math.cos(angleA);
            bEnd.y = bStart.y + lenB * Math.sin(angleA);
          }
        }
      }
    } else if (constraint.type === 'perpendicular') {
      // Make two segments perpendicular by rotating the second 90deg from the first
      const [segAId, segBId] = constraint.targets;
      const segA = state.lines.find(l => l.id === segAId);
      const segB = state.lines.find(l => l.id === segBId);
      if (segA && segB) {
        const aStart = s.points.find(p => p.id === segA.startPointId);
        const aEnd = s.points.find(p => p.id === segA.endPointId);
        const bStart = s.points.find(p => p.id === segB.startPointId);
        const bEnd = s.points.find(p => p.id === segB.endPointId);
        if (aStart && aEnd && bStart && bEnd) {
          const dxA = aEnd.x - aStart.x, dyA = aEnd.y - aStart.y;
          const lenB = Math.hypot(bEnd.x - bStart.x, bEnd.y - bStart.y);
          if (lenB > 0) {
            // Perpendicular: rotate A's direction by 90deg (CCW)
            const perpAngle = Math.atan2(dyA, dxA) + Math.PI / 2;
            bEnd.x = bStart.x + lenB * Math.cos(perpAngle);
            bEnd.y = bStart.y + lenB * Math.sin(perpAngle);
          }
        }
      }
    }
    // Add more exact constraint types here if needed
  }

  // Return a new DrawingState with updated points
  return {
    ...s,
    lines: state.lines,
    circles: state.circles,
    masters: state.masters,
    instances: state.instances,
    constraints: state.constraints,
  };
}
