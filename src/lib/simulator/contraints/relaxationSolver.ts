// src/lib/simulator/constraints/relaxationSolver.ts
// Iterative relaxation solver for fixedDistance, horizontal, vertical, etc.

import type { DrawingState } from '../types/state';
import type {
  Constraint,
  FixedDistanceConstraint,
  HorizontalConstraint,
  VerticalConstraint,
} from '../types/constraint';

export interface RelaxationOptions {
  maxIterations: number;
  tolerance?: number;
}

/**
 * Repeatedly nudges point positions to satisfy:
 * - fixedDistance: keep two points at a given distance
 * - horizontal: same y-coordinate
 * - vertical:   same x-coordinate
 */
export function solveRelaxation(
  state: DrawingState,
  constraints: Constraint[],
  options: RelaxationOptions
): DrawingState {
  // Work on a fresh copy of points so we never mutate the original state
  const s: DrawingState = {
    ...state,
    points: state.points.map(p => ({ ...p })),
  };

  // Helper to fetch a mutable point by id
  const getPoint = (id: string) => s.points.find(p => p.id === id)!;

  let lastMaxError = Infinity;
  let stagnantCount = 0;

  for (let iter = 0; iter < options.maxIterations; iter++) {
    let maxError = 0;

    for (const constraint of constraints) {
      // Unpack the two target IDs
      const [idA, idB] = constraint.targets;
      const pointA = getPoint(idA);
      const pointB = getPoint(idB);

      switch (constraint.type) {
        case 'horizontal': {
          // Move both points to their average Y
          const midY = 0.5 * (pointA.y + pointB.y);
          const errY = Math.abs(pointA.y - midY);
          maxError = Math.max(maxError, errY);
          pointA.y = midY;
          pointB.y = midY;
          break;
        }
        case 'vertical': {
          // Move both points to their average X
          const midX = 0.5 * (pointA.x + pointB.x);
          const errX = Math.abs(pointA.x - midX);
          maxError = Math.max(maxError, errX);
          pointA.x = midX;
          pointB.x = midX;
          break;
        }
        case 'fixedDistance': {
          // Keep two points at a fixed distance
          const fd = constraint as FixedDistanceConstraint;
          const dx = pointB.x - pointA.x;
          const dy = pointB.y - pointA.y;
          const curr = Math.hypot(dx, dy);
          if (curr === 0) break;
          const err = curr - fd.distance;
          maxError = Math.max(maxError, Math.abs(err));
          const ux = dx / curr;
          const uy = dy / curr;
          // Move each point half the error
          pointA.x +=  0.5 * ux *  err;
          pointA.y +=  0.5 * uy *  err;
          pointB.x += -0.5 * ux *  err;
          pointB.y += -0.5 * uy *  err;
          break;
        }
        case 'equalLength': {
          // This constraint type requires line IDs, not point IDs
          // For now, skip it in the relaxation solver
          break;
        }
        case 'parallel': {
          // This constraint type requires line IDs, not point IDs
          // For now, skip it in the relaxation solver
          break;
        }
        case 'perpendicular': {
          // This constraint type requires line IDs, not point IDs
          // For now, skip it in the relaxation solver
          break;
        }
        // Add more constraint types here if needed
      }
    }

    // Stop early if all errors are within tolerance
    if (options.tolerance != null && maxError < options.tolerance) {
      break;
    }
    // If error is not decreasing, break and warn
    if (Math.abs(maxError - lastMaxError) < 1e-6) {
      stagnantCount++;
      if (stagnantCount > 5) {
        if (typeof window !== 'undefined') {
          console.warn('Constraint solver: Unsolvable or conflicting constraints detected.');
        }
        break;
      }
    } else {
      stagnantCount = 0;
    }
    lastMaxError = maxError;
  }

  // Return a new DrawingState with updated points
  return {
    ...s,
    lines:     state.lines,
    circles:   state.circles,
    masters:   state.masters,
    instances: state.instances,
    constraints: state.constraints,
  };
}
