import React from 'react';
import { Source } from '../types';
import { Globe } from 'lucide-react';

interface SourceCardProps {
  source: Source;
  index: number;
}

export const SourceCard: React.FC<SourceCardProps> = ({ source, index }) => {
  // Extract hostname for cleaner display
  let domain = '';
  try {
    domain = new URL(source.uri).hostname.replace('www.', '');
  } catch (e) {
    domain = 'web';
  }

  return (
    <a
      href={source.uri}
      target="_blank"
      rel="noopener noreferrer"
      className="flex-shrink-0 group flex flex-col justify-between w-36 h-24 p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 cursor-pointer shadow-sm"
    >
      <div className="text-xs text-slate-500 font-medium truncate mb-1 flex items-center gap-1">
         <Globe size={10} />
         <span className="truncate">{domain}</span>
      </div>
      <div className="text-xs font-semibold text-slate-800 line-clamp-3 leading-relaxed group-hover:text-brand-700 transition-colors">
        {source.title}
      </div>
      <div className="text-[10px] text-slate-400 mt-auto flex items-center gap-1">
        <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-bold text-slate-600">
            {index + 1}
        </div>
      </div>
    </a>
  );
};