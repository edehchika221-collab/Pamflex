import React from 'react';
import { Microscope, Cpu, Palette, Globe, TrendingUp, Music, Code, Film, Compass } from 'lucide-react';

interface DiscoverViewProps {
  onSearch: (query: string) => void;
}

const CATEGORIES = [
  { id: 'tech', label: 'Technology', icon: Cpu, color: 'bg-blue-100 text-blue-600', query: 'Latest technology trends 2024' },
  { id: 'science', label: 'Science', icon: Microscope, color: 'bg-green-100 text-green-600', query: 'Recent scientific breakthroughs' },
  { id: 'arts', label: 'Arts & Culture', icon: Palette, color: 'bg-purple-100 text-purple-600', query: 'Modern art trends' },
  { id: 'world', label: 'World News', icon: Globe, color: 'bg-orange-100 text-orange-600', query: 'Global news summary today' },
  { id: 'finance', label: 'Finance', icon: TrendingUp, color: 'bg-emerald-100 text-emerald-600', query: 'Stock market today' },
  { id: 'entertainment', label: 'Entertainment', icon: Film, color: 'bg-pink-100 text-pink-600', query: 'Top rated movies 2024' },
];

const TRENDING = [
  { text: "Impact of AI on software engineering jobs", category: "Tech" },
  { text: "SpaceX Starship launch updates", category: "Science" },
  { text: "Best travel destinations for 2025", category: "Travel" },
  { text: "Healthy meal prep ideas for beginners", category: "Lifestyle" },
  { text: "Explanation of quantum entanglement", category: "Physics" },
  { text: "History of the Roman Empire summary", category: "History" }
];

export const DiscoverView: React.FC<DiscoverViewProps> = ({ onSearch }) => {
  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar bg-[#F3F3F2]">
      <div className="w-full max-w-5xl mx-auto px-6 py-12">
        
        {/* Header */}
        <div className="mb-10 flex items-center gap-3">
          <div className="p-3 bg-brand-100 text-brand-700 rounded-xl">
            <Compass size={32} />
          </div>
          <div>
            <h1 className="font-heading text-3xl font-bold text-slate-900 mb-1">Discover</h1>
            <p className="text-slate-500 text-lg">Explore curated topics and trending conversations.</p>
          </div>
        </div>

        {/* Featured Insight Hero */}
        <div className="w-full bg-gradient-to-r from-brand-600 to-indigo-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden group cursor-pointer mb-12 hover:shadow-xl transition-all duration-300" onClick={() => onSearch("Tell me about scientific curiosity")}>
           <div className="relative z-10">
             <div className="flex items-center gap-2 text-brand-200 font-bold tracking-wider text-xs uppercase mb-3">
                <span className="w-2 h-2 rounded-full bg-brand-300 animate-pulse"></span>
                Daily Inspiration
             </div>
             <h3 className="font-heading text-2xl md:text-3xl font-bold mb-4 leading-tight max-w-2xl">"The important thing is not to stop questioning. Curiosity has its own reason for existing."</h3>
             <div className="flex items-center gap-3 opacity-90">
                <span className="font-medium">— Albert Einstein</span>
                <span className="w-1 h-1 bg-white/50 rounded-full"></span>
                <span className="text-sm text-brand-100">Click to explore</span>
             </div>
           </div>
           {/* Decorative circles */}
           <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl group-hover:opacity-10 transition-opacity duration-500"></div>
           <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity duration-500"></div>
        </div>

        {/* Featured Categories Grid */}
        <div className="mb-12">
            <h2 className="font-heading text-xl font-bold text-slate-800 mb-6">Browse by Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => (
                <button
                key={cat.id}
                onClick={() => onSearch(cat.query)}
                className="group flex items-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-brand-200 hover:-translate-y-0.5 transition-all duration-200 text-left"
                >
                <div className={`p-4 rounded-xl mr-5 ${cat.color} group-hover:scale-110 transition-transform duration-300`}>
                    <cat.icon size={24} strokeWidth={2.5} />
                </div>
                <div>
                    <h3 className="font-heading font-semibold text-slate-900 text-lg mb-1 group-hover:text-brand-600 transition-colors">
                    {cat.label}
                    </h3>
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">View Topics</span>
                </div>
                </button>
            ))}
            </div>
        </div>

        {/* Trending Section */}
        <div className="mb-8">
           <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-slate-800 mb-6">
             <TrendingUp className="text-brand-600" size={24} />
             Trending Now
           </h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {TRENDING.map((item, idx) => (
               <button
                 key={idx}
                 onClick={() => onSearch(item.text)}
                 className="flex flex-col p-5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-brand-300 transition-all group text-left relative overflow-hidden"
               >
                 <div className="absolute top-0 right-0 p-3 opacity-5 text-slate-900 font-heading font-bold text-4xl group-hover:opacity-10 transition-opacity">
                    {idx + 1}
                 </div>
                 <span className="text-xs font-bold text-brand-600 mb-2 uppercase tracking-wide">{item.category}</span>
                 <span className="font-medium text-slate-700 group-hover:text-slate-900 text-lg leading-snug pr-6">{item.text}</span>
               </button>
             ))}
           </div>
        </div>

      </div>
    </div>
  );
};