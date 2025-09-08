// src/lib/simulator/storageManager.ts
// Manages saving, loading, and deleting sketchpads from localStorage

import { DrawingState } from './types/state';

export interface SavedSketchpad {
  id: string;
  name: string;
  timestamp: number;
  data: DrawingState;
}

export class StorageManager {
  private static STORAGE_KEY = 'sketchpad_saves';
  private static MAX_SAVES = 20; // Limit number of saved sketches

  /**
   * Save a sketchpad to localStorage
   */
  static saveSketchpad(name: string, data: DrawingState): string {
    const saves = this.getAllSaves();
    const id = crypto.randomUUID();
    const timestamp = Date.now();
    
    const newSave: SavedSketchpad = {
      id,
      name,
      timestamp,
      data
    };

    // Add new save to the beginning
    saves.unshift(newSave);

    // Limit the number of saves
    if (saves.length > this.MAX_SAVES) {
      saves.splice(this.MAX_SAVES);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(saves));
    return id;
  }

  /**
   * Load a sketchpad from localStorage
   */
  static loadSketchpad(id: string): DrawingState | null {
    const saves = this.getAllSaves();
    const save = saves.find(s => s.id === id);
    return save ? save.data : null;
  }

  /**
   * Delete a sketchpad from localStorage
   */
  static deleteSketchpad(id: string): boolean {
    const saves = this.getAllSaves();
    const initialLength = saves.length;
    const filteredSaves = saves.filter(s => s.id !== id);
    
    if (filteredSaves.length !== initialLength) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredSaves));
      return true;
    }
    return false;
  }

  /**
   * Get all saved sketchpads
   */
  static getAllSaves(): SavedSketchpad[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading saves from localStorage:', error);
      return [];
    }
  }

  /**
   * Get a specific save by ID
   */
  static getSaveById(id: string): SavedSketchpad | null {
    const saves = this.getAllSaves();
    return saves.find(s => s.id === id) || null;
  }

  /**
   * Update the name of a saved sketchpad
   */
  static updateSaveName(id: string, newName: string): boolean {
    const saves = this.getAllSaves();
    const saveIndex = saves.findIndex(s => s.id === id);
    
    if (saveIndex !== -1) {
      saves[saveIndex].name = newName;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(saves));
      return true;
    }
    return false;
  }

  /**
   * Clear all saved sketchpads
   */
  static clearAllSaves(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Export a sketchpad as a downloadable file
   */
  static exportSketchpad(save: SavedSketchpad): void {
    const dataStr = JSON.stringify(save, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `${save.name.replace(/[^a-z0-9]/gi, '_')}_${new Date(save.timestamp).toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(link.href);
  }

  /**
   * Import a sketchpad from a file
   */
  static importSketchpad(file: File): Promise<SavedSketchpad> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const imported = JSON.parse(content) as SavedSketchpad;
          
          // Validate the imported data
          if (!imported.id || !imported.name || !imported.data) {
            throw new Error('Invalid sketchpad file format');
          }
          
          // Generate new ID and timestamp for imported save
          imported.id = crypto.randomUUID();
          imported.timestamp = Date.now();
          
          resolve(imported);
        } catch (error) {
          reject(new Error('Failed to parse sketchpad file'));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
}
