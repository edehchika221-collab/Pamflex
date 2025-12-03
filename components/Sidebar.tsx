import React, { useState, useEffect } from 'react';
import { Home, Compass, Bookmark, Settings, Plus, ChevronLeft, MessageSquare, Trash2, History, Copy, Check } from 'lucide-react';
import { ViewState, SearchHistoryItem } from '../types';
import { getSearchHistory, subscribeToStorageUpdates, clearHistory } from '../services/storage';

interface SidebarProps {
  activeView: ViewState;
  onChangeView: (view: ViewState) => void;
  onNewThread: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onOpenSettings: () => void;
  onHistorySelect: (query: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeView, 
  onChangeView, 
  onNewThread, 
  isOpen, 
  setIsOpen,
  onOpenSettings,
  onHistorySelect
}) => {
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const navItems = [
    { id: ViewState.HOME, icon: Home, label: 'Home' },
    { id: ViewState.DISCOVER, icon: Compass, label: 'Discover' },
    { id: ViewState.LIBRARY, icon: Bookmark, label: 'Saved' },
  ];

  useEffect(() => {
    const loadHistory = () => setHistory(getSearchHistory());
    loadHistory();
    return subscribeToStorageUpdates(loadHistory);
  }, []);

  // Keyboard shortcut for New Thread
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + I or Cmd + I
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        onNewThread();
        if (window.innerWidth < 768) setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNewThread, setIsOpen]);

  const handleHistoryClick = (query: string) => {
    onHistorySelect(query);
    if(window.innerWidth < 768) setIsOpen(false);
  };

  const handleCopy = (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const groupHistoryByDate = (items: SearchHistoryItem[]) => {
    const groups: { label: string; items: SearchHistoryItem[] }[] = [];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    
    const todayItems = items.filter(i => i.timestamp >= todayStart);
    const yesterdayItems = items.filter(i => i.timestamp >= yesterdayStart && i.timestamp < todayStart);
    const olderItems = items.filter(i => i.timestamp < yesterdayStart);
    
    if (todayItems.length > 0) groups.push({ label: 'Today', items: todayItems });
    if (yesterdayItems.length > 0) groups.push({ label: 'Yesterday', items: yesterdayItems });
    if (olderItems.length > 0) groups.push({ label: 'Previous 7 Days', items: olderItems });
    
    return groups;
  };

  const historyGroups = groupHistoryByDate(history);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 z-30 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed md:static top-0 left-0 h-full bg-[#F9F9F8] md:bg-transparent border-r border-slate-200/60 
          w-64 py-6 px-4 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] z-40
          ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0 md:shadow-none'}
        `}
        aria-label="Sidebar"
      >
        {/* Header / Logo */}
        <div className="flex items-center justify-between mb-8 px-2">
          <div 
            className="flex items-center gap-2.5 cursor-pointer group" 
            onClick={() => onChangeView(ViewState.HOME)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') onChangeView(ViewState.HOME); }}
          >
             <div className="w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:bg-brand-700 transition-colors rotate-3 group-hover:rotate-6 duration-300">
               {/* Pamflex Custom Logo */}
               <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5h5a3 3 0 0 1 0 6h-3" />
                  <path d="M10 18v-6" />
                  <path d="M7 15l3 3 3-3" strokeWidth="2.5" />
                  <path d="M7 5h3" />
               </svg>
             </div>
             <span className="font-heading font-bold text-xl tracking-tight text-slate-900">Pamflex</span>
          </div>
          <button 
            className="md:hidden text-slate-500 hover:text-slate-700 p-1" 
            onClick={() => setIsOpen(false)}
            aria-label="Close sidebar"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
        </div>

        {/* New Thread Button */}
        <button 
          onClick={() => {
            onNewThread();
            if(window.innerWidth < 768) setIsOpen(false);
          }}
          className="group relative flex items-center w-full bg-white hover:bg-[#F9F9F9] border border-slate-200/80 hover:border-slate-300 text-slate-600 hover:text-slate-900 py-2.5 px-3 rounded-full shadow-sm hover:shadow-md transition-all duration-200 mb-8"
          aria-label="Start new thread (Ctrl + I)"
          title="Start new thread (Ctrl + I)"
        >
           <div className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 group-hover:bg-brand-50 text-slate-500 group-hover:text-brand-600 transition-colors mr-3 shadow-sm border border-slate-50 group-hover:border-brand-100">
             <Plus size={14} strokeWidth={3} />
           </div>
           
           <span className="text-sm font-semibold tracking-tight flex-grow text-left">New Thread</span>
           
           <span className="hidden md:inline-block text-[10px] font-bold text-slate-300 group-hover:text-slate-400 border border-slate-100 group-hover:border-slate-200 bg-slate-50 px-1.5 py-0.5 rounded transition-colors">
             Ctrl I
           </span>
        </button>

        {/* Nav Items */}
        <nav className="space-y-1" aria-label="Main Navigation">
          {navItems.map((item) => {
             const isActive = activeView === item.id;
             return (
              <button
                key={item.id}
                onClick={() => {
                    onChangeView(item.id);
                    if(window.innerWidth < 768) setIsOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-100' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}
                `}
              >
                <item.icon size={18} className={isActive ? 'text-brand-600' : 'text-slate-500'} aria-hidden="true" />
                {item.label}
              </button>
             )
          })}
        </nav>
        
        {/* History Section */}
        <div className="mt-6 flex-1 overflow-y-auto no-scrollbar flex flex-col min-h-0 pb-4">
            {history.length > 0 && (
                <div className="flex items-center justify-between px-3 mb-2 pt-2 group/header">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <History size={12} />
                      History
                    </span>
                    <button 
                        onClick={clearHistory}
                        className="text-[10px] text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1 opacity-0 group-hover/header:opacity-100 hover:opacity-100 focus:opacity-100"
                        title="Clear History"
                    >
                        Clear
                    </button>
                </div>
            )}
            
            <div className="fade-in-up">
              {historyGroups.map((group) => (
                  <div key={group.label} className="mb-4">
                      <div className="px-3 mb-1.5 text-[10px] font-bold text-slate-400/80 uppercase tracking-wider">
                          {group.label}
                      </div>
                      <div className="space-y-0.5">
                          {group.items.map((item) => (
                              <div 
                                key={item.id} 
                                className="group relative flex items-center rounded-lg hover:bg-slate-100 transition-colors w-full"
                              >
                                  <button
                                      onClick={() => handleHistoryClick(item.query)}
                                      className="flex-1 flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 text-left overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
                                  >
                                      <span className="text-slate-400 group-hover:text-brand-500 transition-colors flex-shrink-0">
                                        <MessageSquare size={16} />
                                      </span>
                                      <span className="truncate font-medium">{item.query}</span>
                                  </button>
                                  
                                  <button
                                      onClick={(e) => handleCopy(e, item.query, item.id)}
                                      className={`
                                        absolute right-2 p-1.5 rounded-md transition-all duration-200
                                        ${copiedId === item.id 
                                          ? 'text-green-600 bg-green-50 opacity-100' 
                                          : 'text-slate-400 hover:text-brand-600 hover:bg-white/80 opacity-0 group-hover:opacity-100 focus:opacity-100'
                                        }
                                      `}
                                      title="Copy query"
                                      aria-label="Copy query"
                                  >
                                      {copiedId === item.id ? <Check size={14} /> : <Copy size={14} />}
                                  </button>
                              </div>
                          ))}
                      </div>
                  </div>
              ))}
            </div>
            
            {history.length === 0 && (
               <div className="px-6 py-8 text-center opacity-50">
                  <div className="inline-flex p-3 rounded-full bg-slate-100 text-slate-400 mb-2">
                     <History size={16} />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">No history yet</p>
               </div>
            )}
        </div>

        {/* Settings / Footer */}
        <div className="mt-auto pt-4 space-y-2 flex-shrink-0">
             {/* Separator */}
             <div className="h-px w-full bg-slate-200/60 mb-4" role="separator" />
             
             <button 
                onClick={onOpenSettings}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
             >
                <Settings size={18} className="text-slate-500" aria-hidden="true" />
                Settings
            </button>

             <div className="px-3 mt-4">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500">
                    <a href="#" className="hover:text-slate-700">Download</a>
                    <a href="#" className="hover:text-slate-700">Privacy</a>
                    <a href="#" className="hover:text-slate-700">Terms</a>
                </div>
             </div>
        </div>
      </aside>
    </>
  );
};