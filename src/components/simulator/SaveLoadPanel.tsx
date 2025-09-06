// src/components/simulator/SaveLoadPanel.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { StorageManager, SavedSketchpad } from '@/lib/simulator/storageManager';
import { DrawingState } from '@/lib/simulator/types/state';

interface SaveLoadPanelProps {
  drawing: DrawingState;
  onLoad: (data: DrawingState) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function SaveLoadPanel({ drawing, onLoad, isOpen, onClose }: SaveLoadPanelProps) {
  const [saves, setSaves] = useState<SavedSketchpad[]>([]);
  const [saveName, setSaveName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saves from localStorage
  useEffect(() => {
    if (isOpen) {
      setSaves(StorageManager.getAllSaves());
    }
  }, [isOpen]);

  // Handle save
  const handleSave = () => {
    if (!saveName.trim()) return;
    
    const id = StorageManager.saveSketchpad(saveName.trim(), drawing);
    setSaves(StorageManager.getAllSaves());
    setSaveName('');
    
    // Show success feedback
    const saveButton = document.getElementById('save-button');
    if (saveButton) {
      const originalText = saveButton.textContent;
      saveButton.textContent = 'Saved!';
      saveButton.style.background = '#22ff77';
      setTimeout(() => {
        saveButton.textContent = originalText;
        saveButton.style.background = '';
      }, 1000);
    }
  };

  // Handle load
  const handleLoad = (save: SavedSketchpad) => {
    onLoad(save.data);
    onClose();
  };

  // Handle delete
  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this sketchpad?')) {
      StorageManager.deleteSketchpad(id);
      setSaves(StorageManager.getAllSaves());
    }
  };

  // Handle export
  const handleExport = (save: SavedSketchpad) => {
    StorageManager.exportSketchpad(save);
  };

  // Handle import
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError(null);
    StorageManager.importSketchpad(file)
      .then((imported) => {
        // Save the imported sketchpad
        StorageManager.saveSketchpad(imported.name, imported.data);
        setSaves(StorageManager.getAllSaves());
        
        // Clear file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      })
      .catch((error) => {
        setImportError(error.message);
      });
  };

  // Handle edit name
  const handleEditName = (save: SavedSketchpad) => {
    setEditingId(save.id);
    setEditingName(save.name);
  };

  // Handle save name edit
  const handleSaveNameEdit = () => {
    if (editingId && editingName.trim()) {
      StorageManager.updateSaveName(editingId, editingName.trim());
      setSaves(StorageManager.getAllSaves());
      setEditingId(null);
      setEditingName('');
    }
  };

  // Handle cancel name edit
  const handleCancelNameEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-black border-2 border-green-700 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-green-300 font-mono text-xl">Save/Load Sketchpads</h2>
          <button
            onClick={onClose}
            className="text-green-400 hover:text-green-200 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Save Section */}
        <div className="mb-6 p-4 border border-green-700 rounded">
          <h3 className="text-green-300 font-mono mb-3">Save Current Sketchpad</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Enter sketchpad name..."
              className="flex-1 p-2 bg-green-900 text-green-200 font-mono border border-green-700 rounded"
              onKeyPress={(e) => e.key === 'Enter' && handleSave()}
            />
            <button
              id="save-button"
              onClick={handleSave}
              disabled={!saveName.trim()}
              className="px-4 py-2 bg-green-700 text-green-200 font-mono border border-green-600 rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save
            </button>
          </div>
        </div>

        {/* Import Section */}
        <div className="mb-6 p-4 border border-green-700 rounded">
          <h3 className="text-green-300 font-mono mb-3">Import Sketchpad</h3>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="block w-full text-green-200 font-mono file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-green-200 file:bg-green-700 file:hover:bg-green-600"
          />
          {importError && (
            <div className="mt-2 text-red-400 text-sm">{importError}</div>
          )}
        </div>

        {/* Load Section */}
        <div className="mb-6">
          <h3 className="text-green-300 font-mono mb-3">Saved Sketchpads</h3>
          {saves.length === 0 ? (
            <div className="text-green-400 font-mono text-center py-8">
              No saved sketchpads yet
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {saves.map((save) => (
                <div
                  key={save.id}
                  className="flex items-center justify-between p-3 border border-green-700 rounded hover:bg-green-900"
                >
                  <div className="flex-1">
                    {editingId === save.id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="flex-1 p-1 bg-green-800 text-green-200 font-mono border border-green-600 rounded text-sm"
                          onKeyPress={(e) => e.key === 'Enter' && handleSaveNameEdit()}
                        />
                        <button
                          onClick={handleSaveNameEdit}
                          className="px-2 py-1 bg-green-600 text-green-200 font-mono text-xs rounded hover:bg-green-500"
                        >
                          ✓
                        </button>
                        <button
                          onClick={handleCancelNameEdit}
                          className="px-2 py-1 bg-red-600 text-red-200 font-mono text-xs rounded hover:bg-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-green-200 font-mono">{save.name}</span>
                        <span className="text-green-500 text-xs">
                          {new Date(save.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleLoad(save)}
                      className="px-3 py-1 bg-blue-600 text-blue-200 font-mono text-xs rounded hover:bg-blue-500"
                      title="Load"
                    >
                      Load
                    </button>
                    <button
                      onClick={() => handleExport(save)}
                      className="px-3 py-1 bg-yellow-600 text-yellow-200 font-mono text-xs rounded hover:bg-yellow-500"
                      title="Export"
                    >
                      Export
                    </button>
                    <button
                      onClick={() => handleEditName(save)}
                      className="px-3 py-1 bg-green-600 text-green-200 font-mono text-xs rounded hover:bg-green-500"
                      title="Edit Name"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(save.id)}
                      className="px-3 py-1 bg-red-600 text-red-200 font-mono text-xs rounded hover:bg-red-500"
                      title="Delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete ALL saved sketchpads? This cannot be undone.')) {
                StorageManager.clearAllSaves();
                setSaves([]);
              }
            }}
            className="px-4 py-2 bg-red-700 text-red-200 font-mono border border-red-600 rounded hover:bg-red-600"
          >
            Clear All Saves
          </button>
          
          <button
            onClick={onClose}
            className="px-4 py-2 bg-green-700 text-green-200 font-mono border border-green-600 rounded hover:bg-green-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
