import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { User, Bot, RefreshCw, Copy, ThumbsUp, ThumbsDown, Bookmark, Check, BrainCircuit, FileText, Video, Music, File, Sparkles, Image as ImageIcon } from 'lucide-react';
import { SourceCard } from './SourceCard';

interface MessageBubbleProps {
  message: Message;
  isLast: boolean;
  onRegenerate?: () => void;
  onSave?: () => void;
  isSaved?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, 
  isLast, 
  onRegenerate, 
  onSave, 
  isSaved = false 
}) => {
  const [sourcesCopied, setSourcesCopied] = useState(false);
  const isUser = message.role === 'user';
  
  // Detect if generating image (based on service text)
  const isGeneratingImage = message.role === 'model' && 
                            message.text.toLowerCase().includes("generating image") && 
                            !message.generatedImage;
                            
  // Detect if generating video
  const isGeneratingVideo = message.role === 'model' &&
                            message.text.toLowerCase().includes("generating video") &&
                            !message.generatedVideo;

  const handleCopySources = async () => {
    if (!message.sources || message.sources.length === 0) return;
    const urls = message.sources.map(s => s.uri).join('\n');
    try {
      await navigator.clipboard.writeText(urls);
      setSourcesCopied(true);
      setTimeout(() => setSourcesCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy sources', err);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(message.text);
  };

  if (isUser) {
    return (
      <div className="w-full max-w-3xl mx-auto py-8 px-4">
        <h2 className="text-2xl md:text-3xl font-heading font-medium text-slate-900 mb-4 whitespace-pre-wrap">
          {message.text}
        </h2>
        {/* User Attachments Display */}
        {message.attachments && message.attachments.length > 0 && (
            <div className="flex gap-2 mt-4 overflow-x-auto pb-2 no-scrollbar">
                {message.attachments.map((att, i) => (
                    <div key={i} className="relative group flex-shrink-0">
                        {att.type === 'image' ? (
                            <img 
                                src={`data:${att.mimeType};base64,${att.data}`} 
                                alt={att.name} 
                                title={att.name}
                                className="h-20 w-auto rounded-lg border border-slate-200 object-cover" 
                            />
                        ) : (
                            <div 
                                className="h-20 w-24 bg-slate-50 border border-slate-200 rounded-lg flex flex-col items-center justify-center p-2 gap-1.5 transition-colors hover:bg-slate-100" 
                                title={att.name}
                            >
                                {att.type === 'video' && <Video size={20} className="text-slate-500" />}
                                {att.type === 'audio' && <Music size={20} className="text-slate-500" />}
                                {att.type === 'text' && <FileText size={20} className="text-slate-500" />}
                                {att.type === 'file' && <File size={20} className="text-slate-500" />}
                                
                                <span className="text-[10px] text-slate-600 truncate w-full text-center font-medium">
                                    {att.name}
                                </span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )}
      </div>
    );
  }

  // Model Response
  return (
    <div className="w-full max-w-3xl mx-auto py-2 px-4 mb-8">
      
      {/* Answer Section */}
      <div className="flex gap-4">
        <div className="flex-shrink-0 mt-1" aria-hidden="true">
            <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white shadow-sm">
                <Bot size={18} />
            </div>
        </div>
        
        <div className="flex-grow min-w-0">
            <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-slate-900">Pamflex</span>
                {message.isStreaming && <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" role="status" aria-label="Generating response"></span>}
            </div>

            {/* Image Generation Skeleton */}
            {isGeneratingImage && (
                <div className="mb-6 mt-2 max-w-sm w-full animate-in fade-in zoom-in-95 duration-300">
                    <div className="aspect-square rounded-2xl bg-slate-50 border border-slate-200 relative overflow-hidden flex flex-col items-center justify-center text-slate-400 shadow-inner">
                         <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full animate-shimmer" />
                         <div className="relative z-10 flex flex-col items-center gap-3">
                            <div className="p-3 bg-white/50 rounded-full ring-1 ring-slate-200/50 shadow-sm animate-pulse">
                                <Sparkles size={24} className="text-brand-400" />
                            </div>
                            <span className="text-sm font-medium text-slate-500 animate-pulse">Creating masterpiece...</span>
                         </div>
                    </div>
                </div>
            )}
            
            {/* Video Generation Skeleton */}
            {isGeneratingVideo && (
                <div className="mb-6 mt-2 w-full max-w-md animate-in fade-in zoom-in-95 duration-300">
                    <div className="aspect-video rounded-2xl bg-slate-50 border border-slate-200 relative overflow-hidden flex flex-col items-center justify-center text-slate-400 shadow-inner">
                         <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full animate-shimmer" />
                         <div className="relative z-10 flex flex-col items-center gap-3">
                            <div className="p-3 bg-white/50 rounded-full ring-1 ring-slate-200/50 shadow-sm animate-pulse">
                                <Video size={24} className="text-brand-400" />
                            </div>
                            <span className="text-sm font-medium text-slate-500 animate-pulse">Generating video...</span>
                         </div>
                    </div>
                </div>
            )}
            
            {/* Generated Media */}
            {message.generatedImage && (
                <div className="mb-4 mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <img 
                        src={`data:image/jpeg;base64,${message.generatedImage}`} 
                        alt="Generated by AI" 
                        className="rounded-xl shadow-md border border-slate-100 max-w-full md:max-w-sm hover:shadow-lg transition-shadow"
                    />
                </div>
            )}
            {message.generatedVideo && (
                <div className="mb-4 mt-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                     <video 
                        src={message.generatedVideo} 
                        controls 
                        className="rounded-xl shadow-md border border-slate-100 max-w-full"
                        style={{ maxHeight: '400px' }}
                     />
                </div>
            )}

            <div className="prose prose-slate prose-p:leading-relaxed prose-a:text-brand-600 prose-headings:font-heading prose-headings:text-slate-900 max-w-none text-slate-800 text-[15px] md:text-base">
                <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>
            
            {/* Sources Section */}
            {message.sources && message.sources.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-100 animate-fade-in">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <div className="w-4 h-4" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                        </div>
                        Sources
                    </div>
                    <button 
                        onClick={handleCopySources}
                        className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-medium text-slate-400 hover:text-brand-600 hover:bg-slate-50 rounded transition-colors"
                        title="Copy all source links"
                        aria-label="Copy all source links"
                    >
                        {sourcesCopied ? <Check size={12} /> : <Copy size={12} />}
                        <span>{sourcesCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar" role="list" aria-label="Sources">
                    {message.sources.map((src, idx) => (
                    <div role="listitem" key={`${src.uri}-${idx}`}>
                      <SourceCard source={src} index={idx} />
                    </div>
                    ))}
                </div>
                </div>
            )}

            {!message.isStreaming && (
                <div className="mt-4 flex items-center gap-2 pt-1" role="toolbar" aria-label="Response actions">
                    <button onClick={handleCopyText} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors" title="Copy response">
                        <Copy size={14} />
                    </button>
                    {onSave && (
                        <button 
                            onClick={onSave}
                            className={`p-1.5 rounded-md transition-all duration-200 ${isSaved ? 'text-brand-600 bg-brand-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
                            title="Save response"
                        >
                            <Bookmark size={14} className={isSaved ? "fill-current" : ""} />
                        </button>
                    )}
                    <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors" title="Good response">
                        <ThumbsUp size={14} />
                    </button>
                    {isLast && onRegenerate && (
                         <button 
                            onClick={onRegenerate}
                            className="ml-auto flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
                         >
                            <RefreshCw size={12} />
                            Rewrite
                        </button>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};