'use client';

import React, {
  useRef,
  useCallback,
  useState,
  useEffect,
  MouseEventHandler,
} from 'react';
import type { Point, Line, Circle, Instance } from '@/lib/simulator/types/models';
import type { Vec2 } from '@/lib/simulator/geometryUtils';
import { DrawingState } from '@/lib/simulator/types/state';
import type { Constraint, HorizontalConstraint, VerticalConstraint } from '@/lib/simulator/types/constraint';
import {
  dist2,
  closestPointOnSeg,
  findSnapPoint,
  snapToSegment,
  snapToCircle,
  findIntersections,
} from '@/lib/simulator/geometryUtils';
import ConstraintTypeToolbar from './ConstraintTypeToolbar';
import { ConstraintManager } from '@/lib/simulator/contraints/constraintManager';
import { HistoryManager } from '@/lib/simulator/historyManager';
import { addConstraintBetweenPoints, addConstraintBetweenLines } from '@/lib/simulator/constraintUtils';

interface Props {
  points: Point[];
  lines: Line[];
  circles: Circle[];
  instances: Instance[];
  selectedElements: string[];
  currentTool: 'select' | 'point' | 'line' | 'circle' | 'move' | 'delete' | 'constraint';
  onPointCreate: (x: number, y: number) => void;
  onLineCreate: (x1: number, y1: number, x2: number, y2: number) => void;
  onCircleCreate: (cx: number, cy: number, radius: number) => void;
  onElementSelect: (id: string, multi: boolean) => void;
  onElementMove: (ids: string[], dx: number, dy: number) => void;
  onElementDelete: (id: string) => void;
  drawing: DrawingState;                        
  setDrawing: (next: DrawingState) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  offset: { x: number; y: number };
  setOffset: (offset: { x: number; y: number }) => void;
}

const SNAP_RADIUS = 15; // Base snap radius, will be scaled with zoom

/** Renders all lines */
const LinesLayer = React.memo(function LinesLayer({
  lines,
  points,
  selected,
}: {
  lines: Line[];
  points: Point[];
  selected: string[];
}) {
  return (
    <>
      {lines.map(l => {
        const A = points.find(p => p.id === l.startPointId);
        const B = points.find(p => p.id === l.endPointId);
        if (!A || !B) return null;
        const sel = selected.includes(l.id);
        const isHighlighted = (l as any).highlight;
        return (
          <line
            key={l.id}
            x1={A.x} y1={A.y}
            x2={B.x} y2={B.y}
            stroke={isHighlighted ? '#ffff00' : sel ? '#22ff77' : '#00ff00'}
            strokeWidth={isHighlighted ? 6 : sel ? 4 : 2}
            style={{
              transition: 'all 1.2s ease-in-out',
              filter: isHighlighted ? 'drop-shadow(0 0 12px #ffff00cc)' : 
                      sel ? 'drop-shadow(0 0 8px #22ff77cc) drop-shadow(0 0 16px #00ff8880)' : undefined
            }}
          />
        );
      })}
    </>
  );
});
LinesLayer.displayName = 'LinesLayer';

/** Renders all circles */
const CirclesLayer = React.memo(function CirclesLayer({
  circles,
  points,
  selected,
}: {
  circles: Circle[];
  points: Point[];
  selected: string[];
}) {
  return (
    <>
      {circles.map(c => {
        const C = points.find(p => p.id === c.centerPointId);
        const R = points.find(p => p.id === c.radiusPointId);
        if (!C || !R) return null;
        const r = Math.hypot(R.x - C.x, R.y - C.y);
        const sel = selected.includes(c.id);
        return (
          <circle
            key={c.id}
            cx={C.x} cy={C.y} r={r}
            fill="none"
            stroke={sel ? '#22ff77' : '#00ff00'}
            strokeWidth={sel ? 4 : 2}
            style={{
              transition: 'all 1.2s ease-in-out',
              filter: sel ? 'drop-shadow(0 0 8px #22ff77cc) drop-shadow(0 0 16px #00ff8880)' : undefined
            }}
          />
        );
      })}
    </>
  );
});
CirclesLayer.displayName = 'CirclesLayer';

/** Renders all points with selection highlighting */
const PointsLayer = React.memo(function PointsLayer({
  points,
  selected,
  constraintFirstId,
  constraintSecondId,
}: {
  points: Point[];
  selected: string[];
  constraintFirstId?: string | null;
  constraintSecondId?: string | null;
}) {
  return (
    <>
      {points.map(point => {
        const sel = selected.includes(point.id);
        const isConstraintFirst = point.id === constraintFirstId;
        const isConstraintSecond = point.id === constraintSecondId;
        
        let fillColor = '#00ff00'; // Default green
        let strokeColor = 'none';
        let strokeWidth = 0;
        let glowFilter = '';
        
        if (isConstraintFirst) {
          fillColor = '#ffff00'; // Yellow for first constraint point
          strokeColor = '#ff8800';
          strokeWidth = 3;
          glowFilter = 'drop-shadow(0 0 8px #ffff00cc)';
        } else if (isConstraintSecond) {
          fillColor = '#00ffff'; // Cyan for second constraint point
          strokeColor = '#0088ff';
          strokeWidth = 3;
          glowFilter = 'drop-shadow(0 0 8px #00ffffcc)';
        } else if (sel) {
          fillColor = '#22ff77'; // Bright green for selected
          strokeColor = '#22ff77';
          strokeWidth = 2;
          glowFilter = 'drop-shadow(0 0 8px #22ff77cc)';
        }
        
        const isHighlighted = (point as any).highlight;
        return (
          <circle
            key={point.id}
            cx={point.x}
            cy={point.y}
            r={isHighlighted ? 8 : sel ? 6 : 4}
            fill={isHighlighted ? '#ffff00' : fillColor}
            stroke={isHighlighted ? '#ff8800' : strokeColor}
            strokeWidth={isHighlighted ? 4 : strokeWidth}
            style={{ 
              filter: isHighlighted ? 'drop-shadow(0 0 12px #ffff00cc)' : glowFilter
            }}
            pointerEvents="none"
          />
        );
      })}
    </>
  );
});
PointsLayer.displayName = 'PointsLayer';

export default React.memo(function Canvas({
  points,
  lines,
  circles,
  instances,
  selectedElements,
  currentTool,
  onPointCreate,
  onLineCreate,
  onCircleCreate,
  onElementSelect,
  onElementMove,
  onElementDelete,
  drawing,                    
  setDrawing,
  zoom,
  setZoom,
  offset,
  setOffset,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewSize, setViewSize] = useState({ w: 0, h: 0 });

  // Live previews & snap dot
  const [previewLine, setPreviewLine] = useState<{ start: Point; end: Vec2 } | null>(null);
  const [previewCircle, setPreviewCircle] = useState<{ center: Point; radius: number } | null>(null);
  const [previewSnap, setPreviewSnap] = useState<Vec2 | null>(null);

  // Interaction state
  const [isDrawing, setIsDrawing] = useState(false);
  const [tempStart, setTempStart] = useState<Point | null>(null);
  const [tempCenter, setTempCenter] = useState<Point | null>(null);
  const [dragStart, setDragStart] = useState<Vec2 | null>(null);
  const [hasSavedMove, setHasSavedMove] = useState(false); // ✅ ADD THIS

  // State for Constraint Selection
  const [constraintFirstId, setConstraintFirstId] = useState<string | null>(null);
  const [constraintFirstType, setConstraintFirstType] = useState<'point' | 'line' | null>(null);
  const [constraintSecondId, setConstraintSecondId] = useState<string | null>(null);
  const [showConstraintToolbar, setShowConstraintToolbar] = useState(false);
  const [toolbarPos, setToolbarPos] = useState<{x: number, y: number} | null>(null);

  // --- Constraint tool state ---
  // const [constraintFirstPointId, setConstraintFirstPointId] = useState<string | null>(null);

  // Panning state
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<{ x: number, y: number } | null>(null);

  // Track SVG size for viewport culling
  useEffect(() => {
    function update() {
      if (!svgRef.current) return;
      const { width, height } = svgRef.current.getBoundingClientRect();
      setViewSize({ w: width, h: height });
    }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Reset constraint tool state when tool changes
  useEffect(() => {
    if (currentTool !== 'constraint') {
      setConstraintFirstId(null);
      setConstraintFirstType(null);
      setConstraintSecondId(null);
      setShowConstraintToolbar(false);
      setToolbarPos(null);
    }
  }, [currentTool]);

  // Helper function to determine appropriate constraint types for points
  const getPointConstraintTypes = useCallback((firstId: string, secondId: string, allPoints: Point[]): string[] => {
    const first = allPoints.find(p => p.id === firstId);
    const second = allPoints.find(p => p.id === secondId);
    if (!first || !second) return ['fixedDistance'];

    const dx = Math.abs(second.x - first.x);
    const dy = Math.abs(second.y - first.y);
    const distance = Math.hypot(dx, dy);

    // If points are very close, only allow fixed distance
    if (distance < 5) return ['fixedDistance'];

    // If points are nearly horizontal (Y coordinates very close), suggest horizontal constraint
    if (dy < 10 && dx > 20) {
      return ['horizontal', 'fixedDistance'];
    }

    // If points are nearly vertical (X coordinates very close), suggest vertical constraint
    if (dx < 10 && dy > 20) {
      return ['vertical', 'fixedDistance'];
    }

    // For diagonal points, show all options but prioritize based on geometry
    if (dx > dy) {
      return ['horizontal', 'fixedDistance', 'vertical'];
    } else {
      return ['vertical', 'fixedDistance', 'horizontal'];
    }
  }, []);

  // Convert screen coords → SVG coords
  const getCoords = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current!.getBoundingClientRect();
    // Account for the SVG transform offset and zoom
    return { 
      x: (e.clientX - rect.left - offset.x) / zoom, 
      y: (e.clientY - rect.top - offset.y) / zoom 
    };
  }, [offset, zoom]); // Include offset and zoom in dependencies

  // --- Simple hit-test for select, move, delete ---
  const hitTest = useCallback((x: number, y: number): string | null => {
    // Scale hit areas with zoom for better usability
    const hitRadius = Math.max(8 / zoom, 2); // Minimum 2px hit radius
    const lineHitRadius = Math.max(5 / zoom, 1); // Minimum 1px line hit radius
    
    // Check for a nearby point
    for (const point of points) {
      if (dist2({ x: point.x, y: point.y }, { x, y }) <= hitRadius * hitRadius) return point.id;
    }
    // Check for a nearby line
    for (const line of lines) {
      const start = points.find(pt => pt.id === line.startPointId);
      const end = points.find(pt => pt.id === line.endPointId);
      if (!start || !end) continue; // skip if endpoints missing
      const closest = closestPointOnSeg(start, end, { x, y });
      if (dist2(closest, { x, y }) <= lineHitRadius * lineHitRadius) return line.id;
    }
    // Check for a nearby circle edge
    for (const circle of circles) {
      const center = points.find(pt => pt.id === circle.centerPointId);
      const radiusPt = points.find(pt => pt.id === circle.radiusPointId);
      if (!center || !radiusPt) continue;
      const radius = Math.hypot(radiusPt.x - center.x, radiusPt.y - center.y);
      const distToEdge = Math.abs(Math.hypot(x - center.x, y - center.y) - radius);
      if (distToEdge <= lineHitRadius) return circle.id;
    }
    return null;
  }, [points, lines, circles, zoom]); // Include zoom in dependencies

  // Constraint hit-test: find point or line within threshold
  const constraintHitTest = useCallback((x: number, y: number): { id: string, type: 'point' | 'line' } | null => {
    // Scale hit areas with zoom for better usability
    const pointHitRadius = Math.max(10 / zoom, 3); // Minimum 3px hit radius
    const lineHitRadius = Math.max(7 / zoom, 2); // Minimum 2px line hit radius
    
    for (const point of points) {
      if (dist2({ x: point.x, y: point.y }, { x, y }) <= pointHitRadius * pointHitRadius) return { id: point.id, type: 'point' };
    }
    for (const line of lines) {
      const start = points.find(pt => pt.id === line.startPointId);
      const end = points.find(pt => pt.id === line.endPointId);
      if (!start || !end) continue;
      const closest = closestPointOnSeg(start, end, { x, y });
      if (dist2(closest, { x, y }) <= lineHitRadius * lineHitRadius) return { id: line.id, type: 'line' };
    }
    return null;
  }, [points, lines, zoom]);

  // Universal snapping: points, segments, circles, intersections
  const trySnap = useCallback((x: number, y: number): Point | Vec2 | null => {
    // Scale snap radius with zoom for better usability
    const snapRadius = Math.max(SNAP_RADIUS / zoom, 5); // Minimum 5px snap radius
    
    // 1) existing point
    const p = findSnapPoint(points.map(p => ({ x: p.x, y: p.y })), x, y, snapRadius);
    if (p) return points.find(pt => pt.x === p.x && pt.y === p.y)!;

    // 2) segment
    const seg = snapToSegment(
      lines.map(l => ({
        A: points.find(p => p.id === l.startPointId)!,
        B: points.find(p => p.id === l.endPointId)!,
      })),
      x, y, snapRadius
    );
    if (seg) return seg;

    // 3) circle edge
    const validCircles = circles.map(c => {
      const C = points.find(p => p.id === c.centerPointId);
      const R = points.find(p => p.id === c.radiusPointId);
      if (!C || !R) return null;
      return { center: C, radius: Math.hypot(R.x - C.x, R.y - C.y) };
    }).filter((c): c is { center: Point; radius: number } => c !== null);
    
    const cir = snapToCircle(validCircles, x, y, snapRadius);
    if (cir) return cir;

    // 4) intersections
    const validLines = lines.map(l => {
      const A = points.find(p => p.id === l.startPointId);
      const B = points.find(p => p.id === l.endPointId);
      if (!A || !B) return null;
      return { A, B };
    }).filter((l): l is { A: Point; B: Point } => l !== null);
    
    const validCirclesForIntersections = circles.map(c => {
      const C = points.find(p => p.id === c.centerPointId);
      const R = points.find(p => p.id === c.radiusPointId);
      if (!C || !R) return null;
      return { center: C, radius: Math.hypot(R.x - C.x, R.y - C.y) };
    }).filter((c): c is { center: Point; radius: number } => c !== null);
    
    const ints = findIntersections(validLines, validCirclesForIntersections);
    const near = ints.find(pt => dist2(pt, { x, y }) <= snapRadius * snapRadius);
    if (near) return near;

    return null;
  }, [points, lines, circles, zoom]);

  // Mouse down: start draw/move/delete/select/constraint
  const handleMouseDown: MouseEventHandler<SVGSVGElement> = useCallback(e => {
    const { x, y } = getCoords(e);
    // Only start panning if background is clicked and not using a tool
    if (currentTool === 'select' && !hitTest(x, y)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
      return;
    }
    
    // If constraint tool is active and clicking background, reset constraint state
    if (currentTool === 'constraint' && !constraintHitTest(x, y)) {
      setConstraintFirstId(null);
      setConstraintFirstType(null);
      setConstraintSecondId(null);
      setShowConstraintToolbar(false);
      setToolbarPos(null);
      return;
    }
    
    switch (currentTool) {
      case 'point': {
        const snap = trySnap(x, y);
        onPointCreate(snap ? snap.x : x, snap ? snap.y : y);
        break;
      }
      case 'line': {
        const snap = trySnap(x, y);
        const sx = snap ? snap.x : x;
        const sy = snap ? snap.y : y;
        onPointCreate(sx, sy);
        setTempStart({ id: `tmp${Date.now()}`, x: sx, y: sy } as Point);
        setIsDrawing(true);
        break;
      }
      case 'circle': {
        const snap = trySnap(x, y);
        const cx = snap ? snap.x : x;
        const cy = snap ? snap.y : y;
        setTempCenter({ id: `tmpc${Date.now()}`, x: cx, y: cy } as Point);
        setIsDrawing(true);
        break;
      }
      case 'select': {
        const id = hitTest(x, y);
        if (id) onElementSelect(id, e.ctrlKey || e.metaKey);
        break;
      }
      case 'move': {
        const id = hitTest(x, y);
        if (id && !selectedElements.includes(id)) onElementSelect(id, false);
        setDragStart({ x, y });
        break;
      }
      case 'delete': {
        const id = hitTest(x, y);
        if (id) onElementDelete(id);
        break;
      }
      case 'constraint': {
        const result = constraintHitTest(x, y);
        if (!result) break;
        console.log('Constraint tool: clicked on', result.type, result.id);
        
        if (!constraintFirstId) {
          // First click - select first element
          console.log('Setting first constraint element:', result.id, result.type);
          setConstraintFirstId(result.id);
          setConstraintFirstType(result.type);
          // Don't show toolbar yet, wait for second selection
          setShowConstraintToolbar(false);
          setToolbarPos(null);
        } else if (result.id === constraintFirstId) {
          // Clicked on same element - deselect first
          console.log('Deselecting first constraint element');
          setConstraintFirstId(null);
          setConstraintFirstType(null);
          setShowConstraintToolbar(false);
          setToolbarPos(null);
        } else if (!constraintSecondId) {
          // Second click - select second element and show toolbar
          console.log('Setting second constraint element:', result.id, result.type);
          setConstraintSecondId(result.id);
          // Use screen coordinates for toolbar positioning
          const rect = svgRef.current!.getBoundingClientRect();
          const pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          setToolbarPos(pos);
          setShowConstraintToolbar(true); // Show toolbar now
        } else if (result.id === constraintSecondId) {
          // Clicked on same second element - deselect second
          console.log('Deselecting second constraint element');
          setConstraintSecondId(null);
          setShowConstraintToolbar(false);
          setToolbarPos(null);
        } else {
          // Clicked on different element - replace second
          console.log('Replacing second constraint element:', result.id, result.type);
          setConstraintSecondId(result.id);
          // Use screen coordinates for toolbar positioning
          const rect = svgRef.current!.getBoundingClientRect();
          const pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          setToolbarPos(pos);
          // Keep toolbar visible since we still have two elements
        }
        break;
      }
    }
  }, [
    currentTool, getCoords, hitTest, onPointCreate, onElementSelect, onElementDelete, selectedElements, constraintFirstId,
    constraintSecondId, setToolbarPos, setConstraintFirstId, setConstraintFirstType, setConstraintSecondId, setShowConstraintToolbar, constraintHitTest, trySnap
  ]);

  // Mouse move: update preview & live move
  const handleMouseMove: MouseEventHandler<SVGSVGElement> = useCallback(e => {
    if (isPanning && panStart) {
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      setOffset({ x: offset.x + dx, y: offset.y + dy });
      setPanStart({ x: e.clientX, y: e.clientY });
      return;
    }
    const { x, y } = getCoords(e);
    const s = trySnap(x, y);
    setPreviewSnap(s ? { x: s.x, y: s.y } : null);
    if (isDrawing && tempStart && currentTool === 'line') {
      const end = s || { x, y };
      setPreviewLine({ start: tempStart, end });
    }
    if (isDrawing && tempCenter && currentTool === 'circle') {
      const end = s || { x, y };
      setPreviewCircle({ center: tempCenter, radius: Math.hypot(end.x - tempCenter.x, end.y - tempCenter.y) });
    }
    if (dragStart && currentTool === 'move' && selectedElements.length) {
      if (!hasSavedMove) {
        const history = new HistoryManager();
        history.save(drawing, 'Start move');
        setHasSavedMove(true);
      }
      const dx = x - dragStart.x;
      const dy = y - dragStart.y;
      // --- Enhanced: move points, and points of selected lines/circles ---
      // Collect all point IDs to move
      const pointIdsToMove = new Set(selectedElements);
      // If a line is selected, add its endpoints
      lines.forEach(l => {
        if (selectedElements.includes(l.id)) {
          pointIdsToMove.add(l.startPointId);
          pointIdsToMove.add(l.endPointId);
        }
      });
      // If a circle is selected, add its center and radius points
      circles.forEach(c => {
        if (selectedElements.includes(c.id)) {
          pointIdsToMove.add(c.centerPointId);
          pointIdsToMove.add(c.radiusPointId);
        }
      });
      const movedPoints = points.map(p =>
        pointIdsToMove.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p
      );
      const intermediate: DrawingState = { ...drawing, points: movedPoints };
      const mgr = new ConstraintManager(intermediate);
      const solved = mgr.solve();
      setDrawing({ ...solved, constraints: [...mgr.list()] });
      setDragStart({ x, y });
    }
  }, [getCoords, trySnap, isDrawing, tempStart, tempCenter, dragStart, selectedElements, points, lines, circles, drawing, currentTool, setDrawing, isPanning, panStart, hasSavedMove, setOffset, setPanStart, setPreviewSnap, setPreviewLine, setPreviewCircle, setDragStart, setHasSavedMove]);

  // Handle zoom with mouse wheel
  const handleWheel = useCallback((e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const rect = svgRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Calculate zoom factor (zoom in/out by 10% per wheel step)
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(10, zoom * zoomFactor)); // Limit zoom between 0.1x and 10x
    
    // Calculate new offset to zoom towards mouse position
    const newOffsetX = mouseX - (mouseX - offset.x) * (newZoom / zoom);
    const newOffsetY = mouseY - (mouseY - offset.y) * (newZoom / zoom);
    
    setZoom(newZoom);
    setOffset({ x: newOffsetX, y: newOffsetY });
  }, [zoom, offset]);

  // Mouse up: finalize draw or apply final snap for move
  const handleMouseUp: MouseEventHandler<SVGSVGElement> = useCallback(e => {
    if (isPanning) {
      setIsPanning(false);
      setPanStart(null);
      return;
    }
    const { x, y } = getCoords(e);

    // finish line
    if (isDrawing && tempStart && currentTool === 'line') {
      const end = trySnap(x, y) || { x, y };
      onLineCreate(tempStart.x, tempStart.y, end.x, end.y);
      setIsDrawing(false);
      setTempStart(null);
      setPreviewLine(null);
    }

    // finish circle
    if (isDrawing && tempCenter && currentTool === 'circle') {
      const end = trySnap(x, y) || { x, y };
      const r = Math.hypot(end.x - tempCenter.x, end.y - tempCenter.y);
      onCircleCreate(tempCenter.x, tempCenter.y, r);
      setIsDrawing(false);
      setTempCenter(null);
      setPreviewCircle(null);
    }

    // final snap on move
    if (currentTool === 'move' && dragStart) {
      const s = trySnap(x, y);
      if (s) {
        // snap all selected points by the difference from their current state
        const firstId = selectedElements.find(id => points.some(p => p.id === id));
        if (firstId) {
          const first = points.find(p => p.id === firstId)!;
          // current first.x already includes all intermediate moves
          const dxSnap = s.x - first.x;
          const dySnap = s.y - first.y;
          onElementMove(selectedElements, dxSnap, dySnap);
        }
      }
      setDragStart(null);
      setHasSavedMove(false);
    }
  }, [getCoords, trySnap, isDrawing, tempStart, tempCenter, dragStart, onLineCreate, onCircleCreate, onElementMove, selectedElements, points, currentTool, setIsPanning, setPanStart, setIsDrawing, setTempStart, setPreviewLine, setTempCenter, setPreviewCircle, setDragStart, setHasSavedMove, isPanning]);

  // Cull off-screen shapes (account for zoom and offset)
  const margin = 50 / zoom; // Larger margin when zoomed out
  const visiblePoints = points.filter(p => {
    const screenX = p.x * zoom + offset.x;
    const screenY = p.y * zoom + offset.y;
    return (
      screenX >= -margin && screenX <= viewSize.w + margin &&
      screenY >= -margin && screenY <= viewSize.h + margin
    );
  });
  const visibleLines = lines.filter(l => {
    const A = points.find(p => p.id === l.startPointId);
    const B = points.find(p => p.id === l.endPointId);
    
    // Skip lines with missing points
    if (!A || !B) return false;
    
    const screenAX = A.x * zoom + offset.x;
    const screenAY = A.y * zoom + offset.y;
    const screenBX = B.x * zoom + offset.x;
    const screenBY = B.y * zoom + offset.y;
    return (
      (screenAX >= -margin && screenAY >= -margin && screenAX <= viewSize.w + margin && screenAY <= viewSize.h + margin) ||
      (screenBX >= -margin && screenBY >= -margin && screenBX <= viewSize.w + margin && screenBY <= viewSize.h + margin)
    );
  });
  const visibleCircles = circles.filter(c => {
    const C = points.find(p => p.id === c.centerPointId);
    const R = points.find(p => p.id === c.radiusPointId);
    
    // Skip circles with missing points
    if (!C || !R) return false;
    
    const r = Math.hypot(R.x - C.x, R.y - C.y);
    const screenCX = C.x * zoom + offset.x;
    const screenCY = C.y * zoom + offset.y;
    const screenR = r * zoom;
    return !(
      screenCX + screenR < -margin || screenCX - screenR > viewSize.w + margin ||
      screenCY + screenR < -margin || screenCY - screenR > viewSize.h + margin
    );
  });

  // --- Persistent constraint overlays ---
  const fixedDistanceOverlays = drawing.constraints
    .filter(c => c.type === 'fixedDistance')
    .map(c => {
      const [aId, bId] = c.targets;
      const A = points.find(p => p.id === aId);
      const B = points.find(p => p.id === bId);
      if (!A || !B) return null;
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      return (
        <g key={c.id}>
          <line
            x1={A.x} y1={A.y} x2={B.x} y2={B.y}
            stroke="#ff00ff" strokeWidth={2} strokeDasharray="6,6" opacity={0.7}
            pointerEvents="none"
          />
          {/* Optional: lock icon at midpoint */}
          <text x={mx} y={my - 8} textAnchor="middle" fontSize="16" fill="#ff00ff" pointerEvents="none">🔒</text>
        </g>
      );
    });

  // Horizontal constraint overlays
  const horizontalOverlays = drawing.constraints
    .filter(c => c.type === 'horizontal')
    .map(c => {
      const [aId, bId] = c.targets;
      const A = points.find(p => p.id === aId);
      const B = points.find(p => p.id === bId);
      if (!A || !B) return null;
      const mx = (A.x + B.x) / 2, my = A.y; // Use A's Y coordinate
      return (
        <g key={c.id}>
          <line
            x1={A.x} y1={A.y} x2={B.x} y2={A.y}
            stroke="#00ffff" strokeWidth={2} strokeDasharray="4,4" opacity={0.8}
            pointerEvents="none"
          />
          <text x={mx} y={my - 8} textAnchor="middle" fontSize="16" fill="#00ffff" pointerEvents="none">↔</text>
        </g>
      );
    });

  // Vertical constraint overlays
  const verticalOverlays = drawing.constraints
    .filter(c => c.type === 'vertical')
    .map(c => {
      const [aId, bId] = c.targets;
      const A = points.find(p => p.id === aId);
      const B = points.find(p => p.id === bId);
      if (!A || !B) return null;
      const mx = A.x, my = (A.y + B.y) / 2; // Use A's X coordinate
      return (
        <g key={c.id}>
          <line
            x1={A.x} y1={A.y} x2={A.x} y2={B.y}
            stroke="#00ffff" strokeWidth={2} strokeDasharray="4,4" opacity={0.8}
            pointerEvents="none"
          />
          <text x={mx - 8} y={my} textAnchor="middle" fontSize="16" fill="#00ffff" pointerEvents="none">↕</text>
        </g>
      );
    });

  // --- Persistent overlays for new constraint types ---

  // Equal Length overlays
  const equalLengthOverlays = drawing.constraints
    .filter(c => c.type === 'equalLength')
    .map(c => {
      // Assumes targets = [lineA, lineB]
      const [idA, idB] = c.targets;
      const lA = lines.find(l => l.id === idA);
      const lB = lines.find(l => l.id === idB);
      if (!lA || !lB) return null;
      // Midpoint for each line
      const A1 = points.find(p => p.id === lA.startPointId);
      const A2 = points.find(p => p.id === lA.endPointId);
      const B1 = points.find(p => p.id === lB.startPointId);
      const B2 = points.find(p => p.id === lB.endPointId);
      if (!A1 || !A2 || !B1 || !B2) return null;
      const mx = (A1.x + A2.x + B1.x + B2.x) / 4;
      const my = (A1.y + A2.y + B1.y + B2.y) / 4;
      return (
        <text
          key={c.id}
          x={mx}
          y={my - 10}
          fontSize="18"
          fill="#00ffe6"
          stroke="#001f18"
          strokeWidth={0.7}
          pointerEvents="none"
          style={{ filter: 'drop-shadow(0 0 6px #00ffe699)' }}
          textAnchor="middle"
        >=</text>
      );
    });

  // Parallel overlays
  const parallelOverlays = drawing.constraints
    .filter(c => c.type === 'parallel')
    .map(c => {
      const [idA, idB] = c.targets;
      const lA = lines.find(l => l.id === idA);
      const lB = lines.find(l => l.id === idB);
      if (!lA || !lB) return null;
      // Place ∥ at midpoint between lines
      const A1 = points.find(p => p.id === lA.startPointId);
      const A2 = points.find(p => p.id === lA.endPointId);
      const B1 = points.find(p => p.id === lB.startPointId);
      const B2 = points.find(p => p.id === lB.endPointId);
      if (!A1 || !A2 || !B1 || !B2) return null;
      const mx = (A1.x + A2.x + B1.x + B2.x) / 4;
      const my = (A1.y + A2.y + B1.y + B2.y) / 4;
      return (
        <text
          key={c.id}
          x={mx}
          y={my - 14}
          fontSize="22"
          fill="#44ffd0"
          stroke="#001f18"
          strokeWidth={0.7}
          pointerEvents="none"
          style={{ filter: 'drop-shadow(0 0 6px #22ff77bb)' }}
          textAnchor="middle"
        >∥</text>
      );
    });

  // Perpendicular overlays
  const perpendicularOverlays = drawing.constraints
    .filter(c => c.type === 'perpendicular')
    .map(c => {
      const [idA, idB] = c.targets;
      const lA = lines.find(l => l.id === idA);
      const lB = lines.find(l => l.id === idB);
      if (!lA || !lB) return null;
      const A1 = points.find(p => p.id === lA.startPointId);
      const A2 = points.find(p => p.id === lA.endPointId);
      const B1 = points.find(p => p.id === lB.startPointId);
      const B2 = points.find(p => p.id === lB.endPointId);
      if (!A1 || !A2 || !B1 || !B2) return null;
      const mx = (A1.x + A2.x + B1.x + B2.x) / 4;
      const my = (A1.y + A2.y + B1.y + B2.y) / 4;
      return (
        <text
          key={c.id}
          x={mx}
          y={my - 18}
          fontSize="20"
          fill="#ffdb00"
          stroke="#222"
          strokeWidth={0.7}
          pointerEvents="none"
          style={{ filter: 'drop-shadow(0 0 8px #ffec80aa)' }}
          textAnchor="middle"
        >⊥</text>
      );
    });



  return (
    <div className="h-full w-full bg-black crt-scanlines">
      <svg
        ref={svgRef}
        className="h-full w-full cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
      >
        <defs>
          <pattern id="grid" width={20} height={20} patternUnits="userSpaceOnUse">
            <path d="M20 0 L0 0 0 20" fill="none" stroke="#003300" strokeWidth={0.5} />
          </pattern>
          <pattern id="grid-zoomed" width={100} height={100} patternUnits="userSpaceOnUse">
            <path d="M100 0 L0 0 0 100" fill="none" stroke="#002200" strokeWidth={1} />
            <path d="M20 0 L0 0 0 20" fill="none" stroke="#003300" strokeWidth={0.5} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={zoom < 0.5 ? "url(#grid-zoomed)" : "url(#grid)"} />
        <g transform={`translate(${offset.x},${offset.y}) scale(${zoom})`}>
          {/* Snap preview dot */}
          {previewSnap && (
            <circle
              cx={previewSnap.x}
              cy={previewSnap.y}
              r={5}
              fill="rgba(255,255,0,0.5)"
              pointerEvents="none"
            />
          )}

          {/* --- Persistent constraint overlays --- */}
          {fixedDistanceOverlays}
          {horizontalOverlays}
          {verticalOverlays}
          {equalLengthOverlays}
          {parallelOverlays}
          {perpendicularOverlays}

          <LinesLayer lines={visibleLines} points={visiblePoints} selected={selectedElements} />
          <CirclesLayer circles={visibleCircles} points={visiblePoints} selected={selectedElements} />
          <PointsLayer points={visiblePoints} selected={selectedElements} constraintFirstId={constraintFirstId} constraintSecondId={constraintSecondId} />

          {/* Live preview outlines */}
          {previewLine && (
            <line
              x1={previewLine.start.x} y1={previewLine.start.y}
              x2={previewLine.end.x}   y2={previewLine.end.y}
              stroke="#ffff00" strokeWidth={2}
              strokeDasharray="5,5" opacity={0.7}
            />
          )}
          {previewCircle && (
            <circle
              cx={previewCircle.center.x} cy={previewCircle.center.y}
              r={previewCircle.radius}
              fill="none" stroke="#ffff00"
              strokeWidth={2} strokeDasharray="5,5" opacity={0.7}
            />
          )}
        </g>
      </svg>

      {/* Constraint Tool Overlay (only when tool is 'constraint') */}
      {showConstraintToolbar && toolbarPos && (
        <div 
          style={{
            position: "absolute",
            left: Math.max(20, Math.min(toolbarPos.x - 150, window.innerWidth - 320)), // Center on click, avoid edges
            top: Math.max(20, Math.min(toolbarPos.y - 80, window.innerHeight - 100)), // Position above click, avoid edges
            zIndex: 10000,
            pointerEvents: "auto"
          }}
        >
          <ConstraintTypeToolbar
            x={0}
            y={0}
            types={
              constraintFirstType === 'point' ? getPointConstraintTypes(constraintFirstId!, constraintSecondId!, points) 
              : ['equalLength', 'parallel', 'perpendicular']
            }
            onSelect={type => {
              console.log('Constraint selected:', type);
              if (constraintFirstType === 'point') {
                if (type === 'fixedDistance') {
                  addConstraintBetweenPoints(
                    drawing, setDrawing, constraintFirstId!, constraintSecondId!, 'fixedDistance'
                  );
                } else if (type === 'horizontal' || type === 'vertical') {
                  // Add horizontal/vertical constraint between points
                  let newConstraint: Constraint;
                  if (type === 'horizontal') {
                    newConstraint = {
                      id: crypto.randomUUID(),
                      type: 'horizontal',
                      targets: [constraintFirstId!, constraintSecondId!],
                    } as HorizontalConstraint;
                  } else {
                    newConstraint = {
                      id: crypto.randomUUID(),
                      type: 'vertical',
                      targets: [constraintFirstId!, constraintSecondId!],
                    } as VerticalConstraint;
                  }
                  const mgr = new ConstraintManager(drawing);
                  mgr.add(newConstraint);
                  const solved = mgr.solve();
                  setDrawing({ ...solved, constraints: [...mgr.list()] });
                }
              } else if (constraintFirstType === 'line') {
                if (type === 'equalLength' || type === 'parallel' || type === 'perpendicular') {
                  addConstraintBetweenLines(
                    drawing, setDrawing, constraintFirstId!, constraintSecondId!, type
                  );
                }
              }
              // Reset state after adding
              setConstraintFirstId(null);
              setConstraintFirstType(null);
              setConstraintSecondId(null);
              setShowConstraintToolbar(false);
              setToolbarPos(null);
            }}
          />
        </div>
      )}
      
      {/* Constraint Selection Visual Indicator */}
      {currentTool === 'constraint' && (constraintFirstId || constraintSecondId) && (
        <div 
          style={{
            position: "absolute",
            bottom: "20px",
            left: "20px",
            zIndex: 1000,
            pointerEvents: "none",
            background: "rgba(0,0,0,0.8)",
            border: "2px solid #22ff77",
            borderRadius: "8px",
            padding: "8px 12px",
            color: "#22ff77",
            fontFamily: "monospace",
            fontSize: "12px"
          }}
        >
          <div style={{ fontWeight: "bold", marginBottom: "4px" }}>Constraint Selection:</div>
          <div style={{ fontSize: "10px", color: "#00ff88" }}>
            {constraintFirstId ? `1st: ${constraintFirstId.slice(0,8)}...` : "1st: none"}
          </div>
          <div style={{ fontSize: "10px", color: "#00ff88" }}>
            {constraintSecondId ? `2nd: ${constraintSecondId.slice(0,8)}...` : "2nd: none"}
          </div>
          {constraintFirstId && constraintSecondId && (
            <div style={{ fontSize: "10px", color: "#00aa44", marginTop: "4px" }}>
              Click constraint type above
            </div>
          )}
        </div>
      )}

      {/* Zoom indicator overlay */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-75 border border-green-600 px-3 py-2 rounded text-green-400 font-mono text-sm">
        {Math.round(zoom * 100)}% Zoom
      </div>
    </div>
  );
});
