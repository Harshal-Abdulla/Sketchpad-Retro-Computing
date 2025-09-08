// src/lib/simulator/rectifyUtils.ts
import { DrawingState } from './types/state';
import { Point, Line, Circle } from './types/models';

// Snap a value to the nearest grid (default: 10px)
function snapToGrid(val: number, grid: number = 10): number {
  return Math.round(val / grid) * grid;
}

// Returns 'horizontal' or 'vertical' if line is nearly axis-aligned
function isAlmostAxisAligned(A: Point, B: Point, threshold: number = 15): 'horizontal' | 'vertical' | null {
  const dx = B.x - A.x, dy = B.y - A.y;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;
  
  // Normalize angle to 0-180 range
  const normalizedAngle = Math.abs(angle) % 180;
  
  if (normalizedAngle < threshold || Math.abs(normalizedAngle - 180) < threshold) return 'horizontal';
  if (Math.abs(normalizedAngle - 90) < threshold) return 'vertical';
  return null;
}

// Check if a line is nearly parallel to another line
function isNearlyParallel(line1: Line, line2: Line, points: Point[], threshold: number = 15): boolean {
  const A1 = points.find(p => p.id === line1.startPointId);
  const B1 = points.find(p => p.id === line1.endPointId);
  const A2 = points.find(p => p.id === line2.startPointId);
  const B2 = points.find(p => p.id === line2.endPointId);
  
  if (!A1 || !B1 || !A2 || !B2) return false;
  
  const angle1 = Math.atan2(B1.y - A1.y, B1.x - A1.x);
  const angle2 = Math.atan2(B2.y - A2.y, B2.x - A2.x);
  
  const angleDiff = Math.abs(angle1 - angle2);
  const normalizedDiff = Math.min(angleDiff, Math.PI - angleDiff);
  
  return normalizedDiff < (threshold * Math.PI / 180);
}

// Check if a line is nearly perpendicular to another line
function isNearlyPerpendicular(line1: Line, line2: Line, points: Point[], threshold: number = 15): boolean {
  const A1 = points.find(p => p.id === line1.startPointId);
  const B1 = points.find(p => p.id === line1.endPointId);
  const A2 = points.find(p => p.id === line2.startPointId);
  const B2 = points.find(p => p.id === line2.endPointId);
  
  if (!A1 || !B1 || !A2 || !B2) return false;
  
  const angle1 = Math.atan2(B1.y - A1.y, B1.x - A1.x);
  const angle2 = Math.atan2(B2.y - A2.y, B2.x - A2.x);
  
  const angleDiff = Math.abs(angle1 - angle2);
  const normalizedDiff = Math.min(angleDiff, Math.PI - angleDiff);
  
  return Math.abs(normalizedDiff - Math.PI / 2) < (threshold * Math.PI / 180);
}

// Find the best angle for a line based on nearby lines and geometric relationships
function findOptimalAngle(line: Line, allLines: Line[], points: Point[], threshold: number = 15): number | null {
  const A = points.find(p => p.id === line.startPointId);
  const B = points.find(p => p.id === line.endPointId);
  if (!A || !B) return null;
  
  const currentAngle = Math.atan2(B.y - A.y, B.x - A.x);
  const currentDegrees = currentAngle * 180 / Math.PI;
  
  // Check for parallel relationships
  for (const otherLine of allLines) {
    if (otherLine.id === line.id) continue;
    
    const otherA = points.find(p => p.id === otherLine.startPointId);
    const otherB = points.find(p => p.id === otherLine.endPointId);
    if (!otherA || !otherB) continue;
    
    const otherAngle = Math.atan2(otherB.y - otherA.y, otherB.x - otherA.x);
    const otherDegrees = otherAngle * 180 / Math.PI;
    
    // If nearly parallel, use the same angle
    if (Math.abs(currentDegrees - otherDegrees) < threshold) {
      return otherAngle;
    }
    
    // If nearly perpendicular, use 90° difference
    if (Math.abs(Math.abs(currentDegrees - otherDegrees) - 90) < threshold) {
      return otherAngle + Math.PI / 2;
    }
  }
  
  // Check for common angles (0°, 30°, 45°, 60°, 90°, etc.)
  const commonAngles = [0, 30, 45, 60, 90, 120, 135, 150, 180];
  for (const commonAngle of commonAngles) {
    if (Math.abs(currentDegrees - commonAngle) < threshold) {
      return commonAngle * Math.PI / 180;
    }
  }
  
  return null;
}

// Create symmetrical triangle by optimizing angles and proportions
function optimizeTriangle(lines: Line[], points: Point[], gridSize: number): { points: Point[], lines: Line[] } {
  if (lines.length !== 3) return { points: [...points], lines: [...lines] };
  
  const optimizedPoints = [...points];
  const optimizedLines = [...lines];
  
  // Find the three vertices of the triangle
  const vertexIds = new Set<string>();
  lines.forEach(line => {
    vertexIds.add(line.startPointId);
    vertexIds.add(line.endPointId);
  });
  
  if (vertexIds.size !== 3) return { points: [...points], lines: [...lines] };
  
  const vertices = Array.from(vertexIds).map(id => points.find(p => p.id === id)!);
  
  // Calculate current angles
  const angles: number[] = [];
  for (let i = 0; i < 3; i++) {
    const current = vertices[i];
    const next = vertices[(i + 1) % 3];
    const prev = vertices[(i + 2) % 3];
    
    const angle1 = Math.atan2(next.y - current.y, next.x - current.x);
    const angle2 = Math.atan2(prev.y - current.y, prev.x - current.x);
    
    let angle = Math.abs(angle1 - angle2);
    if (angle > Math.PI) angle = 2 * Math.PI - angle;
    angles.push(angle * 180 / Math.PI);
  }
  
  // Try to make it more symmetrical
  const avgAngle = angles.reduce((a, b) => a + b, 0) / 3;
  
  // If it's close to equilateral (60° angles), make it exactly so
  if (Math.abs(avgAngle - 60) < 20) {
    // Find the longest side to use as base
    let longestSide = 0;
    let baseLineIndex = 0;
    
    lines.forEach((line, index) => {
      const start = points.find(p => p.id === line.startPointId)!;
      const end = points.find(p => p.id === line.endPointId)!;
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      if (length > longestSide) {
        longestSide = length;
        baseLineIndex = index;
      }
    });
    
    const baseLine = lines[baseLineIndex];
    const start = points.find(p => p.id === baseLine.startPointId)!;
    const end = points.find(p => p.id === baseLine.endPointId)!;
    
    // Make base horizontal
    const baseY = snapToGrid((start.y + end.y) / 2, gridSize);
    optimizedPoints.forEach(p => {
      if (p.id === start.id || p.id === end.id) {
        p.y = baseY;
      }
    });
    
    // Calculate height for equilateral triangle
    const height = longestSide * Math.sqrt(3) / 2;
    const centerX = (start.x + end.x) / 2;
    const topY = baseY - height;
    
    // Find the third vertex and position it
    const thirdVertexId = vertices.find(v => v.id !== start.id && v.id !== end.id)!.id;
    optimizedPoints.forEach(p => {
      if (p.id === thirdVertexId) {
        p.x = snapToGrid(centerX, gridSize);
        p.y = snapToGrid(topY, gridSize);
      }
    });
  }
  
  return { points: optimizedPoints, lines: optimizedLines };
}

// Rectifies the drawing state: snaps points to grid, straightens lines, tidies circles
export function rectifyDrawing(state: DrawingState): DrawingState {
  console.log('Rectify function called with state:', state);
  
  // 1. Snap all points to grid with adaptive grid size
  const allCoords = [...state.points.map(p => p.x), ...state.points.map(p => p.y)];
  const coordRange = Math.max(...allCoords) - Math.min(...allCoords);
  
  // Adaptive grid: smaller grid for smaller drawings, larger for bigger ones
  let gridSize = 10;
  if (coordRange > 1000) gridSize = 20;
  if (coordRange > 5000) gridSize = 50;
  
  const snappedPoints = state.points.map(p => ({
    ...p,
    x: snapToGrid(p.x, gridSize),
    y: snapToGrid(p.y, gridSize),
  }));
  
  console.log('Snapped points:', snappedPoints);
  
  // 2. Create points lookup
  const pointsById = Object.fromEntries(snappedPoints.map(p => [p.id, p]));
  
  // 3. Rectify lines - make nearly axis-aligned lines exactly so
  const rectifiedLines = state.lines.map(line => {
    const A = pointsById[line.startPointId];
    const B = pointsById[line.endPointId];
    if (!A || !B) return line;
    
    const mode = isAlmostAxisAligned(A, B);
    if (mode === 'horizontal') {
      // Make exactly horizontal by setting both Y coordinates to the same value
      const avgY = snapToGrid((A.y + B.y) / 2, gridSize);
      // Update the points to be exactly horizontal
      const pointIndexA = snappedPoints.findIndex(p => p.id === A.id);
      const pointIndexB = snappedPoints.findIndex(p => p.id === B.id);
      if (pointIndexA !== -1) snappedPoints[pointIndexA].y = avgY;
      if (pointIndexB !== -1) snappedPoints[pointIndexB].y = avgY;
    }
    if (mode === 'vertical') {
      // Make exactly vertical by setting both X coordinates to the same value
      const avgX = snapToGrid((A.x + B.x) / 2, gridSize);
      // Update the points to be exactly vertical
      const pointIndexA = snappedPoints.findIndex(p => p.id === A.id);
      const pointIndexB = snappedPoints.findIndex(p => p.id === B.id);
      if (pointIndexA !== -1) snappedPoints[pointIndexA].x = avgX;
      if (pointIndexB !== -1) snappedPoints[pointIndexB].x = avgX;
    }
    return line;
  });
  
  console.log('Rectified lines:', rectifiedLines);
  
  // 4. Advanced triangle optimization - make nearly equilateral triangles more symmetrical
  if (state.lines.length === 3) {
    console.log('Triangle detected, optimizing...');
    
    const triangleResult = optimizeTriangle(rectifiedLines, snappedPoints, gridSize);
    
    // Replace the points with the optimized ones
    Object.assign(snappedPoints, triangleResult.points);
    
    console.log('Triangle optimized');
  }
  
  // 5. Clean up - only keep points that are actually used by lines OR circles
  const usedPointIds = new Set<string>();
  
  // Add points used by lines
  rectifiedLines.forEach(line => {
    usedPointIds.add(line.startPointId);
    usedPointIds.add(line.endPointId);
  });
  
  // Add points used by circles
  state.circles.forEach(circle => {
    usedPointIds.add(circle.centerPointId);
    usedPointIds.add(circle.radiusPointId);
  });
  
  // Filter out unused points
  const cleanedPoints = snappedPoints.filter(p => usedPointIds.has(p.id));
  
  console.log('Cleaned points (lines + circles):', cleanedPoints);
  
  // 6. Optimize circles - snap radius to grid and center positioning
  const rectifiedCircles = state.circles.map(circle => {
    const center = cleanedPoints.find(p => p.id === circle.centerPointId);
    const radiusPoint = cleanedPoints.find(p => p.id === circle.radiusPointId);
    
    if (!center || !radiusPoint) return circle;
    
    // Calculate current radius
    const currentRadius = Math.hypot(radiusPoint.x - center.x, radiusPoint.y - center.y);
    
    // Snap radius to grid
    const snappedRadius = snapToGrid(currentRadius, gridSize);
    
    // Create new radius point at snapped distance
    const angle = Math.atan2(radiusPoint.y - center.y, radiusPoint.x - center.x);
    const newRadiusPoint = {
      ...radiusPoint,
      x: center.x + snappedRadius * Math.cos(angle),
      y: center.y + snappedRadius * Math.sin(angle),
    };
    
    // Update the radius point in cleanedPoints
    const pointIndex = cleanedPoints.findIndex(p => p.id === radiusPoint.id);
    if (pointIndex !== -1) {
      cleanedPoints[pointIndex] = newRadiusPoint;
    }
    
    return circle;
  });
  
  return {
    ...state,
    points: cleanedPoints,
    lines: rectifiedLines,
    circles: rectifiedCircles,
  };
}

// Merge points that are very close to each other
function mergeClosePoints(points: Point[], threshold: number): Point[] {
  const merged: Point[] = [];
  const mergedIds = new Map<string, string>(); // oldId -> newId
  
  for (const point of points) {
    let mergedWith: Point | null = null;
    
    // Check if this point should be merged with an existing one
    for (const existing of merged) {
      const distance = Math.hypot(point.x - existing.x, point.y - existing.y);
      if (distance <= threshold) {
        mergedWith = existing;
        break;
      }
    }
    
    if (mergedWith) {
      // Merge with existing point
      mergedIds.set(point.id, mergedWith.id);
    } else {
      // Add as new point
      merged.push(point);
    }
  }
  
  return merged;
}

// Update line references after point merging
function updateLineReferences(lines: Line[], mergedPoints: Point[]): Line[] {
  const pointIds = new Set(mergedPoints.map(p => p.id));
  
  return lines.filter(line => {
    // Only keep lines where both endpoints still exist
    return pointIds.has(line.startPointId) && pointIds.has(line.endPointId);
  });
}

// Update circle references after point merging
function updateCircleReferences(circles: Circle[], mergedPoints: Point[]): Circle[] {
  const pointIds = new Set(mergedPoints.map(p => p.id));
  
  return circles.filter(circle => {
    // Only keep circles where both center and radius points still exist
    return pointIds.has(circle.centerPointId) && pointIds.has(circle.radiusPointId);
  });
}
