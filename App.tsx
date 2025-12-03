import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './views/HomeView';
import { ChatView } from './views/ChatView';
import { SavedView } from './views/SavedView';
import { DiscoverView } from './views/DiscoverView';
import { SettingsModal } from './components/SettingsModal';
import { ViewState, RagSettings } from './types';
import { addToHistory } from './services/storage';
import { Menu } from 'lucide-react';

function App() {
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [activeQuery, setActiveQuery] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [ragSettings, setRagSettings] = useState<RagSettings>({
    enabled: true,
    topK: 3,
    thinkingMode: false
  });

  // Transition from Home to Chat
  const handleInitialSearch = (query: string) => {
    addToHistory(query);
    setActiveQuery(query);
    setView(ViewState.CHAT);
  };

  const handleNewThread = () => {
    setActiveQuery('');
    setView(ViewState.HOME);
  };

  const handleToggleRag = () => {
    setRagSettings(prev => ({ ...prev, enabled: !prev.enabled }));
  };

  const handleToggleThinking = () => {
    setRagSettings(prev => ({ ...prev, thinkingMode: !prev.thinkingMode }));
  };

  return (
    <div className="flex h-screen bg-[#F3F3F2]">
      <Sidebar 
        activeView={view} 
        onChangeView={setView} 
        onNewThread={handleNewThread}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onHistorySelect={handleInitialSearch}
      />

      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 p-4 flex md:hidden z-20 pointer-events-none">
         <button 
           className="pointer-events-auto p-2 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-600"
           onClick={() => setIsSidebarOpen(true)}
           aria-label="Open navigation menu"
           aria-expanded={isSidebarOpen}
         >
            <Menu size={20} aria-hidden="true" />
         </button>
      </div>

      <main className="flex-1 h-full relative flex flex-col">
        {/* Views */}
        <div className="flex-1 overflow-hidden relative">
          {view === ViewState.HOME && (
            <HomeView 
              onSearch={handleInitialSearch} 
              ragEnabled={ragSettings.enabled}
              onToggleRag={handleToggleRag}
              // Pass toggle props if HomeView supports them (optional in HomeView props)
            />
          )}
          
          {view === ViewState.CHAT && (
            <ChatView 
              key={activeQuery} 
              initialQuery={activeQuery} 
              ragSettings={ragSettings}
              onToggleRag={handleToggleRag}
              onToggleThinking={handleToggleThinking}
            />
          )}

          {view === ViewState.LIBRARY && (
            <SavedView />
          )}

          {view === ViewState.DISCOVER && (
             <DiscoverView onSearch={handleInitialSearch} />
          )}
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={ragSettings}
        onSettingsChange={setRagSettings}
      />
    </div>
  );
}

export default App;