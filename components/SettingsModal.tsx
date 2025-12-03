
import React, { useEffect, useRef } from 'react';
import { X, Database, Layers } from 'lucide-react';
import { RagSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: RagSettings;
  onSettingsChange: (settings: RagSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  settings, 
  onSettingsChange 
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus management would typically go here (focus trap), 
  // but for this patch we ensure basic semantic structure.
  
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 id="settings-title" className="font-heading text-lg font-bold text-slate-900">Search Settings</h2>
          <button 
            ref={closeButtonRef}
            onClick={onClose}
            className="p-1 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close settings"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {/* RAG Toggle */}
          <div className="flex items-start gap-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg" aria-hidden="true">
              <Database size={20} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="rag-toggle" className="font-medium text-slate-900 cursor-pointer" id="rag-label">
                  Knowledge Base (RAG)
                </label>
                <button 
                  id="rag-toggle"
                  role="switch"
                  aria-checked={settings.enabled}
                  aria-labelledby="rag-label"
                  onClick={() => onSettingsChange({ ...settings, enabled: !settings.enabled })}
                  className={`
                    relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2
                    ${settings.enabled ? 'bg-brand-600' : 'bg-slate-200'}
                  `}
                >
                  <span 
                    aria-hidden="true"
                    className={`
                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                      ${settings.enabled ? 'translate-x-5' : 'translate-x-0'}
                    `}
                  />
                </button>
              </div>
              <p className="text-sm text-slate-500 leading-snug">
                Augment answers with data retrieved from your custom Pinecone index.
              </p>
            </div>
          </div>

          <div className="h-px bg-slate-100 w-full" role="separator" />

          {/* Top K Slider */}
          <div className={`flex items-start gap-4 transition-opacity duration-200 ${settings.enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg" aria-hidden="true">
              <Layers size={20} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="top-k-slider" className="font-medium text-slate-900">
                  Retrieval Count (Top K)
                </label>
                <span className="text-sm font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded" aria-hidden="true">
                  {settings.topK}
                </span>
              </div>
              <input 
                id="top-k-slider"
                type="range" 
                min="1" 
                max="10" 
                step="1"
                value={settings.topK}
                onChange={(e) => onSettingsChange({ ...settings, topK: parseInt(e.target.value) })}
                aria-valuenow={settings.topK}
                aria-valuemin={1}
                aria-valuemax={10}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
              />
              <p className="text-sm text-slate-500 mt-2 leading-snug">
                Number of relevant documents to retrieve and include in the context window.
              </p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
