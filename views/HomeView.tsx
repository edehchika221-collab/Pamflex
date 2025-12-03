import React from 'react';
import { SearchBar } from '../components/SearchBar';
import { TrendingUp, Zap, Globe, Code, Newspaper, MessageCircle } from 'lucide-react';
import { Attachment } from '../types';

interface HomeViewProps {
  onSearch: (query: string) => void;
  ragEnabled?: boolean;
  onToggleRag?: () => void;
}

const suggestions = [
  { icon: TrendingUp, text: "Latest tech IPOs in 2024" },
  { icon: Globe, text: "Climate change solutions" },
  { icon: Zap, text: "Quantum computing explained" },
  { icon: Code, text: "React 19 features" },
];

const popularTopics = [
    { emoji: "🧠", text: "Artificial Intelligence" },
    { emoji: "💰", text: "Crypto & Finance" },
    { emoji: "⚽", text: "Sports Results" },
    { emoji: "🎬", text: "Entertainment News" },
    { emoji: "💻", text: "New Technology" },
    { emoji: "🌍", text: "Global Politics" },
    { emoji: "🧬", text: "Space Science" },
];

export const HomeView: React.FC<HomeViewProps> = ({ onSearch, ragEnabled, onToggleRag }) => {
  const handleSearch = (query: string, attachments: Attachment[]) => {
      // Home view usually just text search start, but SearchBar now emits attachments too
      // For now we just pass text to main app handler which might not handle attachments from home
      // ideally App.tsx should handle attachments from Home too, but for simplicity:
      onSearch(query);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar">
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-4 py-12">
        
        <div className="mb-10 text-center space-y-4">
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
            Where knowledge begins
            </h1>
            <p className="text-slate-500 text-lg font-medium max-w-lg mx-auto">
            Ask anything. Pamflex answers with fast, accurate citations.
            </p>
        </div>

        <div className="w-full mb-10">
            <SearchBar 
              onSearch={handleSearch} 
              ragEnabled={ragEnabled}
              onToggleRag={onToggleRag}
            />
        </div>

        {/* Suggestions */}
        <div className="w-full mb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.map((item, i) => (
                <button 
                    key={i}
                    onClick={() => onSearch(item.text)}
                    className="flex items-center gap-3 p-4 bg-transparent border border-slate-200 rounded-xl hover:bg-white hover:border-slate-300 hover:shadow-sm transition-all text-left group"
                >
                    <div className="text-slate-500 group-hover:text-brand-600 transition-colors">
                        <item.icon size={20} aria-hidden="true" />
                    </div>
                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 truncate">
                        {item.text}
                    </span>
                </button>
                ))}
            </div>
        </div>
        
        {/* Popular Topics Scroll */}
        <div className="w-full">
            <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                <Newspaper size={12} aria-hidden="true" />
                Popular Topics
            </div>
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar mask-linear-fade">
                {popularTopics.map((topic, i) => (
                     <button 
                        key={i}
                        onClick={() => onSearch(topic.text)}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-full hover:border-brand-300 hover:text-brand-700 hover:shadow-sm transition-all whitespace-nowrap"
                     >
                        <span className="text-lg" aria-hidden="true">{topic.emoji}</span>
                        <span className="text-sm font-medium text-slate-700">{topic.text}</span>
                     </button>
                ))}
            </div>
        </div>

        </div>

        {/* Footer */}
        <footer className="w-full py-6 border-t border-slate-200 mt-auto bg-[#F9F9F8]">
            <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
                <div>© 2025 Pamflex Inc.</div>
                <div className="flex flex-wrap gap-6 justify-center">
                    <a href="#" className="hover:text-brand-600 transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-brand-600 transition-colors">Terms of Service</a>
                    <a href="mailto:hello@pamflex.ai" className="hover:text-brand-600 transition-colors">Contact Us</a>
                    <div className="hidden md:flex gap-3 pl-4 border-l border-slate-300">
                        <a href="#" className="hover:text-slate-800 flex items-center gap-1">
                             Twitter
                        </a>
                        <a href="#" className="hover:text-slate-800">Discord</a>
                    </div>
                </div>
            </div>
        </footer>
    </div>
  );
};