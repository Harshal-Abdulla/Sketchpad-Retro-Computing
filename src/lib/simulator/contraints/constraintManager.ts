// src/lib/simulator/constraints/constraintManager.ts
// Manages constraints and applies direct or relaxation solvers.

import type { DrawingState } from '../types/state';
import type { Constraint } from '../types/constraint';
import { solveDirect } from './directSolver';
import { solveRelaxation } from './relaxationSolver';

/**
 * ConstraintManager:
 * - Manages a list of constraints for a DrawingState.
 * - Can add/remove constraints.
 * - Chooses fast direct solver for <5 constraints, relaxation for more.
 * - Returns new DrawingState with solved positions.
 */
// ConstraintManager: manages a list of constraints and solves them for a drawing
export class ConstraintManager {
  private constraints: Constraint[];
  private baseState: DrawingState;

  constructor(state: DrawingState) {
    // Copy constraints so we never mutate the original drawing
    this.baseState = state;
    this.constraints = [...state.constraints];
  }

  // Add a new constraint to the list
  add(constraint: Constraint) {
    this.constraints.push(constraint);
  }

  // Remove a constraint by its ID
  remove(id: string) {
    this.constraints = this.constraints.filter(c => c.id !== id);
  }

  // Solve all constraints and return a new DrawingState
  // Uses direct solver for small systems, relaxation for larger ones
  solve(): DrawingState {
    if (this.constraints.length < 5) {
      // Direct solver is fast and exact for a few constraints
      return solveDirect(this.baseState, this.constraints);
    } else {
      // Relaxation solver is more robust for many constraints
      return solveRelaxation(this.baseState, this.constraints, { maxIterations: 50 });
    }
  }

  // Get a copy of the current constraint list
  list(): Constraint[] {
    return [...this.constraints];
  }
}
