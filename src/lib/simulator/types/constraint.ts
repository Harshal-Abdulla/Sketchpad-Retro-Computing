// src/lib/simulator/types/constraint.ts
// Describes all supported constraint types and their parameters.

// All supported constraint types for the sketch system
export type ConstraintType =
  | 'horizontal'      // Keep two points at the same Y
  | 'vertical'        // Keep two points at the same X
  | 'equalLength'     // Keep two segments the same length
  | 'fixedDistance'   // Keep two points a fixed distance apart
  | 'parallel'        // Keep two segments parallel
  | 'perpendicular';  // Keep two segments perpendicular

// Base interface for any constraint
export interface BaseConstraint {
  id: string;
  type: ConstraintType;
  // Always two target element IDs (points or lines)
  targets: [string, string];
  // Optional: higher priority runs first
  priority?: number;
}

// Specific constraint types
export interface HorizontalConstraint extends BaseConstraint {
  type: 'horizontal';
}
export interface VerticalConstraint extends BaseConstraint {
  type: 'vertical';
}
export interface EqualLengthConstraint extends BaseConstraint {
  type: 'equalLength';
}
export interface FixedDistanceConstraint extends BaseConstraint {
  type: 'fixedDistance';
  distance: number; // required distance in SVG units
}
export interface ParallelConstraint extends BaseConstraint {
  type: 'parallel';
}
export interface PerpendicularConstraint extends BaseConstraint {
  type: 'perpendicular';
}

// Union of all supported constraints
export type Constraint =
  | HorizontalConstraint
  | VerticalConstraint
  | EqualLengthConstraint
  | FixedDistanceConstraint
  | ParallelConstraint
  | PerpendicularConstraint;
