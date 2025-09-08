'use client';

import React from 'react';

/**
 * Available drawing tools.
 */
export type Tool = 'select' | 'point' | 'line' | 'circle' | 'move' | 'delete' | 'constraint';

interface ToolPanelProps {
  /** Currently active tool */
  currentTool: Tool;
  /** Called when the user picks a different tool */
  onToolChange: (tool: Tool) => void;
  /** Called when the user clicks Rectify */
  onRectify: () => void;
}

/**
 * ToolPanel: vertical panel of tool buttons and a Rectify action button.
 */
export default function ToolPanel({ currentTool, onToolChange, onRectify }: ToolPanelProps) {
  // List of available drawing tools with icons and labels
  const TOOL_LIST: { key: Tool; label: string; icon: string }[] = [
    { key: 'select', label: 'Select', icon: '➡︎' },
    { key: 'point',  label: 'Point',  icon: '●' },
    { key: 'line',   label: 'Line',   icon: '─' },
    { key: 'circle', label: 'Circle', icon: '○' },
    { key: 'move',   label: 'Move',   icon: '↕︎' },
    { key: 'delete', label: 'Delete', icon: '✕' },
    { key: 'constraint', label: 'Constraint', icon: '⛓' },
  ];

  return (
    <aside className="w-64 bg-black border-r border-green-700 p-4 space-y-4 crt-scanlines flex flex-col h-full">
      <div>
        <h2 className="text-green-300 font-mono text-lg">Tools</h2>
        {/* Render a button for each tool */}
        {TOOL_LIST.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => onToolChange(key)}
            className={`w-full flex justify-between items-center p-2 font-mono text-green-200 border transition-colors hover:bg-green-800 ${
              currentTool === key ? 'border-green-300 bg-green-900' : 'border-green-700'
            }`}
          >
            <span>{label}</span>
            <span>{icon}</span>
          </button>
        ))}
      </div>
      {/* Rectify Button at the Bottom */}
      <div className="mt-auto pt-4">
        <button
          onClick={onRectify}
          className="w-full flex justify-between items-center p-2 font-mono text-green-200 border border-green-700 transition-colors hover:bg-yellow-800 bg-yellow-900 mt-4 rounded"
          title="Auto-rectify all shapes and points to tidy geometry"
        >
          <span>Rectify</span>
          <span role="img" aria-label="rectify">🛠</span>
        </button>
      </div>
    </aside>
  );
}
