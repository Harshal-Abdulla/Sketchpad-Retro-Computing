// src/lib/simulator/instanceManager.ts
// (Placeholder) Manages master/instance relationships for Sketchpad. Extend as needed.
import type { Instance } from './types/models';

export function getInstanceTransform(instance: Instance) {
  // Return a transform string for SVG
  return `translate(${instance.x},${instance.y}) scale(${instance.scale}) rotate(${instance.rotation})`;
}
