// src/lib/simulator/historyManager.ts

import type { DrawingState, HistoryEntry } from './types/state';

// Manages undo/redo history for DrawingState
export class HistoryManager {
  private past: HistoryEntry[] = [];
  private future: HistoryEntry[] = [];

  constructor(private maxSize = 50) {}

  // Save a snapshot and clear the redo stack
  save(state: DrawingState, description?: string) {
    // Deep copy to avoid mutation
    const snapshot = JSON.parse(JSON.stringify(state)) as DrawingState;
    this.past.push({ snapshot, description });
    if (this.past.length > this.maxSize) this.past.shift();
    this.future = [];
  }

  // Undo: move last past → future, return it
  undo(current: DrawingState): DrawingState | null {
    const last = this.past.pop();
    if (!last) return null;
    this.future.push({ snapshot: JSON.parse(JSON.stringify(current)) });
    return JSON.parse(JSON.stringify(last.snapshot));
  }

  // Redo: move last future → past, return it
  redo(current: DrawingState): DrawingState | null {
    const next = this.future.pop();
    if (!next) return null;
    this.past.push({ snapshot: JSON.parse(JSON.stringify(current)) });
    return JSON.parse(JSON.stringify(next.snapshot));
  }

  // True if there is something to undo
  canUndo(): boolean {
    return this.past.length > 0;
  }

  // True if there is something to redo
  canRedo(): boolean {
    return this.future.length > 0;
  }
}
