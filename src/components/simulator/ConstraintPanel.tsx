// src/components/simulator/ConstraintPanel.tsx
'use client';

import React, { useState } from 'react';
import type {
  Constraint,
  ConstraintType,
  FixedDistanceConstraint,
} from '@/lib/simulator/types/constraint';

interface Props {
  constraints: Constraint[];
  selectedElements: string[];    // IDs of currently selected points/elements
  onAdd: (c: Constraint) => void;
  onRemove: (id: string) => void;
}

// Only the constraint types supported by the solver
const SUPPORTED_TYPES: ConstraintType[] = [
  'horizontal',
  'vertical',
  'equalLength',
  'fixedDistance',
  'parallel',
  'perpendicular',
];

export default function ConstraintPanel({
  constraints,
  selectedElements,
  onAdd,
  onRemove,
}: Props) {
  // State for the new constraint type and distance (if needed)
  const [newType, setNewType] = useState<ConstraintType>('horizontal');
  const [distance, setDistance] = useState<number>(100);

  // Add a new constraint between two selected elements
  const handleAdd = () => {
    if (selectedElements.length !== 2) return;
    const [firstId, secondId] = selectedElements;
    const id = crypto.randomUUID();
    let constraint: Constraint;

    if (newType === 'fixedDistance') {
      constraint = {
        id,
        type: 'fixedDistance',
        targets: [firstId, secondId],
        distance,
      } as FixedDistanceConstraint;
    } else if (newType === 'horizontal' || newType === 'vertical') {
      constraint = {
        id,
        type: newType,
        targets: [firstId, secondId],
      };
    } else if (newType === 'equalLength' || newType === 'parallel' || newType === 'perpendicular') {
      // These constraint types require line IDs, not point IDs
      // For now, we'll assume the selected elements are lines
      constraint = {
        id,
        type: newType,
        targets: [firstId, secondId],
      };
    } else {
      constraint = {
        id,
        type: newType,
        targets: [firstId, secondId],
      };
    }
    onAdd(constraint);
  };

  const canAdd = selectedElements.length === 2;

  return (
    <div className="p-4 bg-black border-t border-green-700">
      <h2 className="text-green-300 font-mono text-lg">CONSTRAINTS</h2>

      <div className="mt-2 flex space-x-2 items-center">
        <select
          value={newType}
          onChange={e => setNewType(e.target.value as ConstraintType)}
          className="flex-1 p-2 bg-green-900 text-green-200 font-mono border border-green-700"
        >
          {SUPPORTED_TYPES.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        {/* Show distance input only for fixedDistance */}
        {newType === 'fixedDistance' && (
          <input
            type="number"
            value={distance}
            onChange={e => setDistance(Number(e.target.value))}
            className="w-20 p-2 bg-green-900 text-green-200 font-mono border border-green-700"
            placeholder="dist"
          />
        )}

        <button
          onClick={handleAdd}
          disabled={!canAdd}
          className={`px-4 py-2 border font-mono ${
            canAdd
              ? 'border-green-500 text-green-200 hover:bg-green-700'
              : 'border-gray-600 text-gray-500 cursor-not-allowed'
          }`}
        >
          ADD
        </button>
      </div>

      {/* List all current constraints */}
      <ul className="mt-4 space-y-1 text-green-200 font-mono">
        {constraints.map(constraint => (
          <li key={constraint.id} className="flex justify-between">
            <span>
              {constraint.type} [{constraint.targets.join(',')}]
              {constraint.type === 'fixedDistance' && ` = ${(constraint as FixedDistanceConstraint).distance}`}
            </span>
            <button onClick={() => onRemove(constraint.id)}>✕</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
