'use client';

import React from 'react';

interface ConstraintTypeToolbarProps {
  x: number;
  y: number;
  types: string[]; // E.g. ['fixedDistance', 'equalLength', 'parallel', 'perpendicular']
  currentType?: string; // Optionally highlight the current selection
  onSelect: (type: string) => void;
}

/**
 * Mini-toolbar for picking a constraint type at a given canvas position
 */
const ICONS: Record<string, string> = {
  fixedDistance: '↔',
  equalLength: '=',
  parallel: '∥',
  perpendicular: '⊥',
  horizontal: '↔',
  vertical: '↕',
};
const LABELS: Record<string, string> = {
  fixedDistance: 'Fixed Distance',
  equalLength: 'Equal Length',
  parallel: 'Parallel',
  perpendicular: 'Perpendicular',
  horizontal: 'Horizontal',
  vertical: 'Vertical',
};

export default function ConstraintTypeToolbar({
  x,
  y,
  types,
  currentType,
  onSelect,
}: ConstraintTypeToolbarProps) {
  // Keyboard shortcuts for constraint selection
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (types.includes('equalLength') && (e.key === 'e' || e.key === 'E')) {
        onSelect('equalLength');
      } else if (types.includes('parallel') && (e.key === 'p' || e.key === 'P')) {
        onSelect('parallel');
      } else if (types.includes('perpendicular') && (e.key === 'x' || e.key === 'X')) {
        onSelect('perpendicular');
      } else if (types.includes('fixedDistance') && (e.key === 'f' || e.key === 'F')) {
        onSelect('fixedDistance');
      } else if (types.includes('horizontal') && (e.key === 'h' || e.key === 'H')) {
        onSelect('horizontal');
      } else if (types.includes('vertical') && (e.key === 'v' || e.key === 'V')) {
        onSelect('vertical');
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [types, onSelect]);

  // Render the toolbar as a styled React component
  return (
    <div
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg,rgba(22,52,28,0.99) 82%,rgba(22,52,28,0.89) 100%)',
        border: '2.5px solid #22ff77',
        borderRadius: 14,
        boxShadow: '0 0 28px #22ff77aa, 0 2px 16px #000b',
        display: 'flex',
        gap: 20,
        padding: '12px 30px',
        fontSize: 25,
        fontFamily: 'monospace',
        color: '#b4ffb4',
        alignItems: 'center',
        userSelect: 'none',
        minWidth: Math.max(52 * types.length, 180),
        minHeight: 38,
        backgroundImage: 'repeating-linear-gradient(180deg, #22442233 0 2px, transparent 2px 7px)',
        filter: 'drop-shadow(0 0 18px #22ff77dd) drop-shadow(0 0 3px #000b)',
        transition: 'opacity 0.20s cubic-bezier(.7,0,.3,1)'
      }}
    >
      {/* Glass reflection stripe for a subtle highlight */}
      <div
        style={{
          position: 'absolute',
          left: 10,
          right: 10,
          top: 7,
          height: 8,
          background: 'linear-gradient(90deg,rgba(255,255,255,0.08) 10%,rgba(255,255,255,0.18) 50%,rgba(255,255,255,0.09) 90%)',
          borderRadius: 8,
          pointerEvents: 'none'
        }}
      />
      {types.map(type => (
        <button
          key={type}
          onClick={e => {
            e.stopPropagation();
            onSelect(type);
          }}
          tabIndex={0}
          aria-label={LABELS[type] || type}
          title={LABELS[type] || type}
          style={{
            minWidth: 40,
            minHeight: 36,
            fontSize: 27,
            color: '#00ff88',
            background: currentType === type
              ? 'rgba(34, 255, 119, 0.24)'
              : 'rgba(12,30,15,0.78)',
            border: currentType === type
              ? '2px solid #99ffb0'
              : '2px solid #22ff77',
            borderRadius: 8,
            fontWeight: 800,
            boxShadow: currentType === type
              ? '0 0 19px #22ff77cc, 0 1px 2px #000c'
              : '0 0 7px #22ff77aa, 0 1px 2px #000b',
            cursor: 'pointer',
            outline: 'none',
            filter: 'drop-shadow(0 0 8px #22ff77cc)',
            transition: 'background 0.14s, border 0.14s, color 0.13s'
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(type);
            }
          }}
        >
          {ICONS[type] || '?'}
        </button>
      ))}
    </div>
  );
}
