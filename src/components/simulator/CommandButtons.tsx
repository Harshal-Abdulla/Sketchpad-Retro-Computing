// src/components/simulator/CommandButtons.tsx
'use client';

import React from 'react';

interface Props {
  onUndo: () => void;
  onRedo: () => void;
  onClearAll: () => void;
  onSaveLoad: () => void;
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

/**
 * Toolbar for undo, redo, and clear actions
 */
export default function CommandButtons({
  onUndo,
  onRedo,
  onClearAll,
  onSaveLoad,
  canUndo,
  canRedo,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}: Props) {
  return (
    <div className="flex items-center p-4 space-x-2 bg-black border-b border-green-700">
      {/* Undo button */}
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className={`px-4 py-2 font-mono border ${
          canUndo
            ? 'border-blue-500 text-blue-400 hover:bg-blue-900'
            : 'border-gray-700 text-gray-600 cursor-not-allowed'
        }`}
      >
        ↺ UNDO
      </button>
      {/* Redo button */}
      <button
        onClick={onRedo}
        disabled={!canRedo}
        className={`px-4 py-2 font-mono border ${
          canRedo
            ? 'border-blue-500 text-blue-400 hover:bg-blue-900'
            : 'border-gray-700 text-gray-600 cursor-not-allowed'
        }`}
      >
        ↻ REDO
      </button>
      
      {/* Save/Load button */}
      <button
        onClick={onSaveLoad}
        className="px-4 py-2 border border-green-600 text-green-400 font-mono hover:bg-green-900"
        title="Save/Load Sketchpads"
      >
        💾 SAVE/LOAD
      </button>
      
      {/* Zoom controls */}
      <div className="flex items-center space-x-2 ml-4">
        <button
          onClick={onZoomOut}
          className="px-3 py-2 border border-green-600 text-green-400 font-mono hover:bg-green-900"
          title="Zoom Out"
        >
          −
        </button>
        <span className="px-2 py-2 text-green-400 font-mono text-sm">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={onZoomIn}
          className="px-3 py-2 border border-green-600 text-green-400 font-mono hover:bg-green-900"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={onResetZoom}
          className="px-3 py-2 border border-green-600 text-green-400 font-mono hover:bg-green-900"
          title="Reset Zoom"
        >
          ⌂
        </button>
      </div>
      
      {/* Clear all button */}
      <button
        onClick={onClearAll}
        className="ml-auto px-4 py-2 border border-red-600 text-red-400 font-mono hover:bg-red-900"
      >
        CLEAR ALL
      </button>
    </div>
  );
}
