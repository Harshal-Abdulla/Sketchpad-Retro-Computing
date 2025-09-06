// src/lib/simulator/types/state.ts
// Aggregates all drawing data and history snapshots.

import { Point, Line, Circle, Master, Instance } from './models';
import { Constraint } from './constraint';

/** The complete drawing state at any time */
export interface DrawingState {
  points: Point[];
  lines: Line[];
  circles: Circle[];
  masters: Master[];
  instances: Instance[];
  constraints: Constraint[];
}

/** A snapshot of the drawing plus an optional description */
export interface HistoryEntry {
  snapshot: DrawingState;
  description?: string;
}
