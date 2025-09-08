// src/app/simulator/page.tsx
'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import Canvas from '@/components/simulator/Canvas';
import ToolPanel, { Tool } from '@/components/simulator/ToolPanel';
import CommandButtons from '@/components/simulator/CommandButtons';
import ConstraintPanel from '@/components/simulator/ConstraintPanel';
import SaveLoadPanel from '@/components/simulator/SaveLoadPanel';

import { HistoryManager } from '@/lib/simulator/historyManager';
import { ConstraintManager } from '@/lib/simulator/contraints/constraintManager';
import { findSnapPoint } from '@/lib/simulator/geometryUtils';

import { rectifyDrawing } from '@/lib/simulator/rectifyUtils';

import type { DrawingState } from '@/lib/simulator/types/state';
import type { Constraint } from '@/lib/simulator/types/constraint';

const EMPTY_DRAWING: DrawingState = {
  points: [],
  lines: [],
  circles: [],
  masters: [],
  instances: [],
  constraints: [],
};

const SNAP_RADIUS = 15;

export default function SimulatorPage() {
  const [drawing, setDrawing] = useState<DrawingState>(EMPTY_DRAWING);
  const [currentTool, setCurrentTool] = useState<Tool>('select');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const history = useRef(new HistoryManager(50));
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  
  // Zoom state
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Save/Load state
  const [isSaveLoadOpen, setIsSaveLoadOpen] = useState(false);

  useEffect(() => {
    setCanUndo(history.current.canUndo());
    setCanRedo(history.current.canRedo());
  }, [drawing]);

  const applyChange = useCallback(
    (next: DrawingState, desc?: string) => {
      history.current.save(drawing, desc);
      setDrawing(next);
      setSelectedIds([]);
    },
    [drawing]
  );

  const onPointCreate = useCallback(
    (x: number, y: number) => {
      const p = { id: crypto.randomUUID(), x, y };
      applyChange({ ...drawing, points: [...drawing.points, p] }, 'Add point');
    },
    [drawing, applyChange]
  );

  const onLineCreate = useCallback(
    (x1: number, y1: number, x2: number, y2: number) => {
      const pts = [...drawing.points];
      const snapA = findSnapPoint(
        drawing.points.map(p => ({ x: p.x, y: p.y })),
        x1, y1, SNAP_RADIUS
      );
      const startId = snapA
        ? drawing.points.find(p => p.x === snapA.x && p.y === snapA.y)!.id
        : (() => {
            const id = crypto.randomUUID();
            pts.push({ id, x: x1, y: y1 });
            return id;
          })();
      const snapB = findSnapPoint(
        drawing.points.map(p => ({ x: p.x, y: p.y })),
        x2, y2, SNAP_RADIUS
      );
      const endId = snapB
        ? drawing.points.find(p => p.x === snapB.x && p.y === snapB.y)!.id
        : (() => {
            const id = crypto.randomUUID();
            pts.push({ id, x: x2, y: y2 });
            return id;
          })();
      const l = { id: crypto.randomUUID(), startPointId: startId, endPointId: endId };
      applyChange({ ...drawing, points: pts, lines: [...drawing.lines, l] }, 'Add line');
    },
    [drawing, applyChange]
  );

  const onCircleCreate = useCallback(
    (cx: number, cy: number, radius: number) => {
      const pts = [...drawing.points];
      const snapC = findSnapPoint(
        drawing.points.map(p => ({ x: p.x, y: p.y })),
        cx, cy, SNAP_RADIUS
      );
      const centerId = snapC
        ? drawing.points.find(p => p.x === snapC.x && p.y === snapC.y)!.id
        : (() => {
            const id = crypto.randomUUID();
            pts.push({ id, x: cx, y: cy });
            return id;
          })();
      const rx = cx + radius, ry = cy;
      const snapR = findSnapPoint(
        drawing.points.map(p => ({ x: p.x, y: p.y })),
        rx, ry, SNAP_RADIUS
      );
      const radiusId = snapR
        ? drawing.points.find(p => p.x === snapR.x && p.y === snapR.y)!.id
        : (() => {
            const id = crypto.randomUUID();
            pts.push({ id, x: rx, y: ry });
            return id;
          })();
      const c = { id: crypto.randomUUID(), centerPointId: centerId, radiusPointId: radiusId };
      applyChange({ ...drawing, points: pts, circles: [...drawing.circles, c] }, 'Add circle');
    },
    [drawing, applyChange]
  );

  const onElementSelect = useCallback(
    (id: string, multi: boolean) =>
      setSelectedIds(curr =>
        multi
          ? curr.includes(id)
            ? curr.filter(i => i !== id)
            : [...curr, id]
          : [id]
      ),
    []
  );

  const onElementMove = useCallback(
    (ids: string[], dx: number, dy: number) => {
      const movedPoints = drawing.points.map(p =>
        ids.includes(p.id) ||
        drawing.lines.some(l => ids.includes(l.id) && (l.startPointId === p.id || l.endPointId === p.id)) ||
        drawing.circles.some(c => ids.includes(c.id) && (c.centerPointId === p.id || c.radiusPointId === p.id))
          ? { ...p, x: p.x + dx, y: p.y + dy }
          : p
      );
      const intermediate: DrawingState = { ...drawing, points: movedPoints };
      const mgr = new ConstraintManager(intermediate);
      const solved = mgr.solve();
      setDrawing({ ...solved, constraints: [...mgr.list()] });
    },
    [drawing]
  );

  const onElementDelete = useCallback(
    (id: string) => {
      applyChange(
        {
          ...drawing,
          points: drawing.points.filter(p => p.id !== id),
          lines: drawing.lines.filter(l => l.id !== id),
          circles: drawing.circles.filter(c => c.id !== id),
        },
        'Delete element'
      );
    },
    [drawing, applyChange]
  );

  const handleUndo = useCallback(() => {
    const prev = history.current.undo(drawing);
    if (prev) setDrawing(prev);
  }, [drawing]);

  const handleRedo = useCallback(() => {
    const nxt = history.current.redo(drawing);
    if (nxt) setDrawing(nxt);
  }, [drawing]);

  const handleClear = useCallback(() => {
    history.current.save(drawing, 'Clear all');
    setDrawing(EMPTY_DRAWING);
  }, [drawing]);

  // Save/Load handlers
  const handleSaveLoad = useCallback(() => {
    setIsSaveLoadOpen(true);
  }, []);

  const handleLoad = useCallback((data: DrawingState) => {
    history.current.save(drawing, 'Load sketchpad');
    setDrawing(data);
    setSelectedIds([]);
  }, [drawing]);

  // Zoom handlers
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(10, prev * 1.2));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(0.1, prev / 1.2));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const handleRectify = useCallback(() => {
    console.log('Rectify tool clicked!');
    console.log('Original drawing:', drawing);
    
    // Add visual feedback - briefly highlight the drawing
    const originalDrawing = drawing;
    const highlightedDrawing = {
      ...drawing,
      points: drawing.points.map(p => ({ ...p, highlight: true })),
      lines: drawing.lines.map(l => ({ ...l, highlight: true })),
      circles: drawing.circles.map(c => ({ ...c, highlight: true }))
    };
    
    // Apply highlight briefly
    setDrawing(highlightedDrawing);
    
    // After a much longer delay to match the very slow animation, apply the actual rectification
    setTimeout(() => {
      const rectified = rectifyDrawing(originalDrawing);
      console.log('Rectified drawing:', rectified);
      applyChange(rectified, 'Rectify drawing');
      console.log('Drawing updated!');
    }, 600);
  }, [drawing, applyChange, setDrawing]);

  const onAddConstraint = useCallback(
    (c: Constraint) => {
      const mgr = new ConstraintManager(drawing);
      mgr.add(c);
      const solved = mgr.solve();
      setDrawing({ ...solved, constraints: [...mgr.list()] });
    },
    [drawing]
  );

  const onRemoveConstraint = useCallback(
    (id: string) => {
      const mgr = new ConstraintManager(drawing);
      mgr.remove(id);
      const solved = mgr.solve();
      setDrawing({ ...solved, constraints: [...mgr.list()] });
    },
    [drawing]
  );

  // Keyboard shortcuts for tool and constraint selection
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'v': setCurrentTool('select'); break;
        case 'l': setCurrentTool('line'); break;
        case 'c': setCurrentTool('circle'); break;
        case '=': case '+': 
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleZoomIn();
          }
          break;
        case '-': 
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleZoomOut();
          }
          break;
        case '0': 
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleResetZoom();
          }
          break;
        // For constraint keys, you may want to trigger a UI or set a constraint mode variable
        // Example: setConstraintType('fixedDistance'), etc. You may need to implement this logic.
        // case 'f': setConstraintType('fixedDistance'); break;
        // case 'e': setConstraintType('equalLength'); break;
        // case 'p': setConstraintType('parallel'); break;
        // case 'x': setConstraintType('perpendicular'); break;
        case 'escape':
          // Cancel constraint creation if active
          if (currentTool === 'constraint') {
            setCurrentTool('select');
          }
          break;
        case 's':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleSaveLoad();
          }
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleZoomIn, handleZoomOut, handleResetZoom, currentTool, handleSaveLoad]);

  return (
    <div className="h-[calc(100vh-7rem)] overflow-hidden flex flex-col">
      <CommandButtons
        onUndo={handleUndo}
        onRedo={handleRedo}
        onClearAll={handleClear}
        onSaveLoad={handleSaveLoad}
        canUndo={canUndo}
        canRedo={canRedo}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetZoom={handleResetZoom}
      />
      <div className="flex-1 flex overflow-hidden">
        <ToolPanel
          currentTool={currentTool}
          onToolChange={setCurrentTool}
          onRectify={handleRectify}
        />
        <div className="flex-1 min-h-0">
          <Canvas
            points={drawing.points}
            lines={drawing.lines}
            circles={drawing.circles}
            instances={drawing.instances}
            selectedElements={selectedIds}
            currentTool={currentTool}
            onPointCreate={onPointCreate}
            onLineCreate={onLineCreate}
            onCircleCreate={onCircleCreate}
            onElementSelect={onElementSelect}
            onElementMove={onElementMove}
            onElementDelete={onElementDelete}
            drawing={drawing}              
            setDrawing={setDrawing}
            zoom={zoom}
            setZoom={setZoom}
            offset={offset}
            setOffset={setOffset}
          />
        </div>
        {/* Constraint Panel moved to right side */}
        <div className="w-80 border-l border-green-700 overflow-y-auto">
          <ConstraintPanel
            constraints={drawing.constraints}
            selectedElements={selectedIds}
            onAdd={onAddConstraint}
            onRemove={onRemoveConstraint}
          />
        </div>
      </div>

      {/* Save/Load Panel */}
      <SaveLoadPanel
        drawing={drawing}
        onLoad={handleLoad}
        isOpen={isSaveLoadOpen}
        onClose={() => setIsSaveLoadOpen(false)}
      />
    </div>
  );
}