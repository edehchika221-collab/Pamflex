import React, { useState, useEffect, useRef } from 'react';
import { Message, RagSettings, Attachment } from '../types';
import { streamMessage } from '../services/gemini';
import { MessageBubble } from '../components/MessageBubble';
import { SearchBar } from '../components/SearchBar';
import { getSavedMessages, toggleMessageSave, subscribeToStorageUpdates } from '../services/storage';

interface ChatViewProps {
  initialQuery?: string;
  ragSettings: RagSettings;
  onToggleRag?: () => void;
  onToggleThinking?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({ 
  initialQuery, 
  ragSettings, 
  onToggleRag,
  onToggleThinking 
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [savedMessageIds, setSavedMessageIds] = useState<Set<string>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showStickyHeader, setShowStickyHeader] = useState(false);

  useEffect(() => {
    const loadSaved = () => {
      const saved = getSavedMessages();
      setSavedMessageIds(new Set(saved.map(m => m.id)));
    };
    loadSaved();
    const unsubscribe = subscribeToStorageUpdates(loadSaved);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (initialQuery && messages.length === 0) {
      handleSearch(initialQuery, []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleScroll = () => {
    if (containerRef.current) {
        setShowStickyHeader(containerRef.current.scrollTop > 100);
    }
  };

  const handleSearch = async (query: string, attachments: Attachment[]) => {
    if ((!query.trim() && attachments.length === 0) || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      attachments: attachments,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    const aiMsgId = (Date.now() + 1).toString();
    const aiMsgPlaceholder: Message = {
      id: aiMsgId,
      role: 'model',
      text: '', 
      sources: [],
      isStreaming: true,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, aiMsgPlaceholder]);

    // Pass current history (excluding the new user/ai message placeholders we just added for UI)
    // Actually, we should include the new user message in history for context
    const history = messages.map(m => ({ role: m.role, text: m.text })); 

    await streamMessage(
      history,
      query,
      attachments,
      (chunk) => {
        setMessages(prev => prev.map(msg => {
          if (msg.id === aiMsgId) {
            return {
              ...msg,
              text: chunk.text,
              sources: chunk.sources,
              generatedImage: chunk.generatedImage,
              generatedVideo: chunk.generatedVideo
            };
          }
          return msg;
        }));
      },
      ragSettings
    );

    setMessages(prev => prev.map(msg => {
      if (msg.id === aiMsgId) {
        return { ...msg, isStreaming: false };
      }
      return msg;
    }));
    setIsLoading(false);
  };

  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
        if (messages[messages.length - 1].role === 'model') {
             setMessages(prev => prev.slice(0, -1));
        }
        handleSearch(lastUserMsg.text, lastUserMsg.attachments || []);
    }
  };

  const handleSaveMessage = (msg: Message) => {
    toggleMessageSave(msg);
  };

  return (
    <div className="flex flex-col h-full relative bg-white">
      {/* Sticky Header */}
      <div 
        className={`absolute top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-10 transition-opacity duration-200 ${showStickyHeader ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
         <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-center">
             <span className="font-heading font-semibold text-slate-700 truncate max-w-md">
                 {messages[0]?.text || 'Chat'}
             </span>
         </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto no-scrollbar pb-32 scroll-smooth"
      >
        <div className="pt-6">
            {messages.map((msg, idx) => (
            <MessageBubble 
                key={msg.id} 
                message={msg} 
                isLast={idx === messages.length - 1}
                onRegenerate={handleRegenerate}
                onSave={() => handleSaveMessage(msg)}
                isSaved={savedMessageIds.has(msg.id)}
            />
            ))}
            <div ref={bottomRef} />
        </div>
      </div>

      {/* Sticky Input Area */}
      <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-white/0 pt-10 pb-6 px-4 z-20">
        <div className="max-w-3xl mx-auto">
          <SearchBar 
            onSearch={handleSearch} 
            placeholder="Ask follow-up..." 
            isCompact={true}
            isProcessing={isLoading}
            ragEnabled={ragSettings.enabled}
            onToggleRag={onToggleRag}
            thinkingEnabled={ragSettings.thinkingMode}
            onToggleThinking={onToggleThinking}
          />
          <div className="text-center mt-2 text-[10px] text-slate-400">
             YourBrandAI can make mistakes. Check important info.
          </div>
        </div>
      </div>
    </div>
  );
};