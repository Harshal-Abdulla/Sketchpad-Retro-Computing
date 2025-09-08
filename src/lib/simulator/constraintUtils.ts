// src/lib/simulator/constraintUtils.ts

import { DrawingState } from './types/state';
import { FixedDistanceConstraint } from './types/constraint';
import { ConstraintManager } from './contraints/constraintManager';
import { HistoryManager } from './historyManager';

/**
 * Adds a fixedDistance constraint between two point IDs
 */
export function addConstraintBetweenPoints(
  drawing: DrawingState,
  setDrawing: (next: DrawingState) => void,
  pointIdA: string,
  pointIdB: string,
  type: 'fixedDistance'
) {
  if (pointIdA === pointIdB) return; // Can't constrain a point to itself

  // Prevent duplicate constraints (order doesn't matter)
  const alreadyExists = drawing.constraints.some(constraint =>
    constraint.type === 'fixedDistance' &&
    ((constraint.targets[0] === pointIdA && constraint.targets[1] === pointIdB) ||
     (constraint.targets[0] === pointIdB && constraint.targets[1] === pointIdA))
  );
  if (alreadyExists) return;

  const pointA = drawing.points.find(p => p.id === pointIdA);
  const pointB = drawing.points.find(p => p.id === pointIdB);
  if (!pointA || !pointB) return;

  // Save to history before solving
  const history = new HistoryManager();
  history.save(drawing, `Add constraint: ${type}`);

  const distance = Math.hypot(pointB.x - pointA.x, pointB.y - pointA.y);

  const newConstraint: FixedDistanceConstraint = {
    id: crypto.randomUUID(),
    type: 'fixedDistance',
    targets: [pointIdA, pointIdB],
    distance,
  };

  const manager = new ConstraintManager(drawing);
  manager.add(newConstraint);
  const solved = manager.solve();

  setDrawing({ ...solved, constraints: manager.list() });
}

/**
 * Adds a line-to-line constraint (equalLength, parallel, perpendicular)
 */
export function addConstraintBetweenLines(
  drawing: DrawingState,
  setDrawing: (next: DrawingState) => void,
  lineIdA: string,
  lineIdB: string,
  type: 'equalLength' | 'parallel' | 'perpendicular'
) {
  if (lineIdA === lineIdB) return;

  // Prevent duplicate constraints (order and type)
  const alreadyExists = drawing.constraints.some(constraint =>
    constraint.type === type &&
    ((constraint.targets[0] === lineIdA && constraint.targets[1] === lineIdB) ||
     (constraint.targets[0] === lineIdB && constraint.targets[1] === lineIdA))
  );
  if (alreadyExists) return;

  // Save to history before solving
  const history = new HistoryManager();
  history.save(drawing, `Add constraint: ${type}`);

  // Explicitly type the constraint object
  let newConstraint;
  if (type === 'equalLength') {
    newConstraint = {
      id: crypto.randomUUID(),
      type: 'equalLength',
      targets: [lineIdA, lineIdB] as [string, string],
    } as import('./types/constraint').EqualLengthConstraint;
  } else if (type === 'parallel') {
    newConstraint = {
      id: crypto.randomUUID(),
      type: 'parallel',
      targets: [lineIdA, lineIdB] as [string, string],
    } as import('./types/constraint').ParallelConstraint;
  } else {
    newConstraint = {
      id: crypto.randomUUID(),
      type: 'perpendicular',
      targets: [lineIdA, lineIdB] as [string, string],
    } as import('./types/constraint').PerpendicularConstraint;
  }

  const manager = new ConstraintManager(drawing);
  manager.add(newConstraint);
  const solved = manager.solve();

  setDrawing({ ...solved, constraints: manager.list() });
}
