// src/components/simulator/ConstraintToolHandler.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Point } from '@/lib/simulator/types/models';
import { DrawingState } from '@/lib/simulator/types/state';
import { ConstraintType } from '@/lib/simulator/types/constraint';
import { addConstraintBetweenPoints } from '@/lib/simulator/constraintUtils';

interface Props {
  tool: string;
  points: Point[];
  drawing: DrawingState;
  setDrawing: (next: DrawingState) => void;
}

export default function ConstraintToolHandler({ tool, points, drawing, setDrawing }: Props) {
  // Track which point is hovered or selected for constraint creation
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Reset state when tool changes
  useEffect(() => {
    if (tool !== 'constraint') {
      setHoveredPointId(null);
      setSelectedPointId(null);
      setErrorMsg(null);
    }
  }, [tool]);

  // Handle clicking a point to create a fixed distance constraint
  function handleClick(pointId: string) {
    if (!selectedPointId) {
      setSelectedPointId(pointId);
      return;
    }
    if (selectedPointId === pointId) return;
    // Prevent duplicate constraints
    const alreadyExists = drawing.constraints.some(c =>
      c.type === 'fixedDistance' &&
      ((c.targets[0] === selectedPointId && c.targets[1] === pointId) ||
       (c.targets[0] === pointId && c.targets[1] === selectedPointId))
    );
    if (alreadyExists) {
      setErrorMsg('Constraint already exists between these points!');
      setTimeout(() => setErrorMsg(null), 1500);
      setSelectedPointId(null);
      return;
    }
    // Try to add the constraint
    try {
      addConstraintBetweenPoints(drawing, setDrawing, selectedPointId, pointId, 'fixedDistance');
    } catch (e) {
      setErrorMsg('Could not add constraint.');
      setTimeout(() => setErrorMsg(null), 1500);
    }
    setSelectedPointId(null);
  }

  // Handle hover state for points
  function handleHover(pointId: string | null) {
    setHoveredPointId(pointId);
  }

  if (tool !== 'constraint') return null;

  // Render overlay for constraint tool
  return (
    <g id="constraint-tool-layer">
      {points.map(point => (
        <circle
          key={point.id}
          cx={point.x}
          cy={point.y}
          r={10}
          fill={point.id === selectedPointId ? 'lime' : hoveredPointId === point.id ? 'yellow' : 'transparent'}
          stroke={hoveredPointId === point.id || selectedPointId === point.id ? 'orange' : 'none'}
          strokeWidth={2}
          onMouseEnter={() => handleHover(point.id)}
          onMouseLeave={() => handleHover(null)}
          onClick={() => handleClick(point.id)}
        />
      ))}
      {errorMsg && (
        <text x={20} y={30} fill="#ff4444" fontSize={18}>{errorMsg}</text>
      )}
    </g>
  );
}
