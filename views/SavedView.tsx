import React, { useState, useEffect } from 'react';
import { Message } from '../types';
import { getSavedMessages, toggleMessageSave, subscribeToStorageUpdates } from '../services/storage';
import { MessageBubble } from '../components/MessageBubble';
import { Bookmark, Trash2, Search } from 'lucide-react';

export const SavedView: React.FC = () => {
  const [savedMessages, setSavedMessages] = useState<Message[]>([]);

  useEffect(() => {
    const loadMessages = () => {
      setSavedMessages(getSavedMessages());
    };
    
    loadMessages();
    const unsubscribe = subscribeToStorageUpdates(loadMessages);
    return unsubscribe;
  }, []);

  const handleRemove = (msg: Message) => {
    toggleMessageSave(msg);
    // State will update via subscription
  };

  if (savedMessages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-sm" aria-hidden="true">
            <Bookmark size={32} className="text-slate-300" />
        </div>
        <h3 className="text-xl font-heading font-semibold text-slate-700 mb-2">No saved items yet</h3>
        <p className="text-slate-500 max-w-xs mx-auto mb-6">
            When you see a response you want to keep, click the bookmark icon to save it here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar bg-[#F3F3F2]">
      <div className="w-full max-w-3xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
            <h1 className="font-heading text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Bookmark className="text-brand-600 fill-current" aria-hidden="true" />
                Saved Responses
            </h1>
            <span className="text-sm font-medium text-slate-500 bg-slate-200/50 px-3 py-1 rounded-full">
                {savedMessages.length} items
            </span>
        </div>
        
        <div className="space-y-6">
            {savedMessages.map((msg) => (
                <div key={msg.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group transition-all hover:shadow-md">
                     <div className="px-4 py-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                            {new Date(msg.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                        <button 
                            onClick={() => handleRemove(msg)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Remove from saved"
                            aria-label="Remove from saved"
                        >
                            <span className="text-xs font-medium">Remove</span>
                            <Trash2 size={14} aria-hidden="true" />
                        </button>
                     </div>
                     {/* Custom wrapper to control spacing inside the card */}
                     <div className="-my-2"> 
                        <MessageBubble 
                            message={msg} 
                            isLast={false} 
                            // Allow toggling save directly from bubble as well
                            onSave={() => handleRemove(msg)}
                            isSaved={true}
                        />
                     </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};