// src/lib/simulator/types/models.ts
// Defines the basic drawing primitives: points, lines, circles, masters, instances.

/** A 2D point with an ID and coordinates */
export interface Point {
  id: string; // unique identifier
  x: number;  // horizontal position
  y: number;  // vertical position
}

/** A line connects two points by their IDs */
export interface Line {
  id: string;
  startPointId: string;
  endPointId: string;
}

/** A circle defined by a center point and a radius point */
export interface Circle {
  id: string;
  centerPointId: string;
  radiusPointId: string;
}

/** A reusable master template of points, lines, circles */
export interface Master {
  id: string;
  name: string;
  pointIds: string[];
  lineIds: string[];
  circleIds: string[];
}

/** An instance of a master, with its own transform */
export interface Instance {
  id: string;
  masterId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}
