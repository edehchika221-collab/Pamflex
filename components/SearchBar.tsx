import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowRight, Mic, Paperclip, Database, 
  Globe, GraduationCap, PenTool, Youtube, MessageCircle, Calculator,
  Check, ChevronDown, AlertCircle, X, BrainCircuit, Image as ImageIcon, Video, Music, FileText,
  File as FileGenericIcon, FileSpreadsheet, FileCode, Loader2, Sparkles, Code, CheckCircle2
} from 'lucide-react';
import { Attachment } from '../types';

interface SearchBarProps {
  initialValue?: string;
  onSearch: (query: string, attachments: Attachment[]) => void;
  placeholder?: string;
  isCompact?: boolean;
  isProcessing?: boolean;
  ragEnabled?: boolean;
  onToggleRag?: () => void;
  thinkingEnabled?: boolean;
  onToggleThinking?: () => void;
}

const FOCUS_MODES = [
  { id: 'web', label: 'All', icon: Globe, description: 'Search across the entire internet', color: 'text-blue-600', bg: 'bg-blue-50', placeholder: undefined },
  { id: 'academic', label: 'Academic', icon: GraduationCap, description: 'Search published academic papers and journals', color: 'text-emerald-600', bg: 'bg-emerald-50', placeholder: "Search academic papers..." },
  { id: 'writing', label: 'Writing', icon: PenTool, description: 'Generate text and creative content without searching the web', color: 'text-pink-600', bg: 'bg-pink-50', placeholder: "What would you like to write?" },
  { id: 'code', label: 'Code Generation', icon: Code, description: 'Generate, debug, and explain code', color: 'text-indigo-600', bg: 'bg-indigo-50', placeholder: "Describe the code you want to generate..." },
  { id: 'image', label: 'Image Generation', icon: ImageIcon, description: 'Create images using AI', color: 'text-purple-600', bg: 'bg-purple-50', placeholder: "Describe the image you want to generate..." },
  { id: 'wolfram', label: 'Wolfram Alpha', icon: Calculator, description: 'Compute answers using computational knowledge', color: 'text-orange-600', bg: 'bg-orange-50', placeholder: "Compute answers..." },
  { id: 'youtube', label: 'YouTube', icon: Youtube, description: 'Search for videos and transcripts', color: 'text-red-600', bg: 'bg-red-50', placeholder: "Search YouTube..." },
  { id: 'reddit', label: 'Reddit', icon: MessageCircle, description: 'Search discussions, forums, and community opinions', color: 'text-orange-700', bg: 'bg-orange-50', placeholder: "Search discussions..." },
];

type FeedbackType = 'default' | 'listening' | 'success' | 'error';

export const SearchBar: React.FC<SearchBarProps> = ({ 
  initialValue = '', 
  onSearch, 
  placeholder = "Ask anything...", 
  isCompact = false,
  isProcessing = false,
  ragEnabled,
  onToggleRag,
  thinkingEnabled,
  onToggleThinking
}) => {
  const [value, setValue] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const [focusMode, setFocusMode] = useState(FOCUS_MODES[0]);
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  
  // Voice Input State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Attachments State
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [processingFiles, setProcessingFiles] = useState<{id: string, name: string}[]>([]);
  const [failedFiles, setFailedFiles] = useState<{id: string, name: string}[]>([]);
  
  // Detect intent for visual cue
  const [isImageIntent, setIsImageIntent] = useState(false);

  // Feedback Toast State
  const [feedback, setFeedback] = useState<{ visible: boolean; text: string; type: FeedbackType }>({ 
    visible: false, text: '', type: 'default' 
  });
  const feedbackTimeout = useRef<any>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const focusMenuRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea and check intent
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
    
    // Check for image generation intent
    const lower = value.toLowerCase();
    const isImage = /^(generate|create|draw|make) (an )?image/.test(lower) || 
                    lower.includes("generate image") || 
                    lower.startsWith("draw");
    setIsImageIntent(isImage);
  }, [value]);

  // Keyboard accessibility: Close menus on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFocusOpen) setIsFocusOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusOpen]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/png;base64,")
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const readFileText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const isUploading = processingFiles.length > 0;
  const canSend = (!!value.trim() || attachments.length > 0) && !isProcessing && !isUploading;

  const handleSend = async () => {
    if (isProcessing || isUploading) return;
    if (!value.trim() && attachments.length === 0) return;

    // Attachments are processed and passed along with the query.
    // The service layer appends text content or adds media parts to the prompt.
    onSearch(value.trim(), attachments);
    
    // Reset
    setValue('');
    setAttachments([]);
    setFailedFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ((value.trim() || attachments.length > 0) && !isProcessing && !isUploading) {
        handleSend();
      }
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputElement = e.target;
    if (!inputElement.files || inputElement.files.length === 0) return;

    // Convert FileList to array safely
    const files = Array.from(inputElement.files || []) as File[];
    
    const newProcessingFiles: { id: string; file: File }[] = files.map(file => ({
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${Math.random().toString(36).substr(2, 5)}`,
        file
    }));

    setProcessingFiles(prev => [...prev, ...newProcessingFiles.map(p => ({ id: p.id, name: p.file.name }))]);
    
    // Clear input immediately so user can select same files again if needed
    inputElement.value = '';

    let successCount = 0;
    let failCount = 0;

    await Promise.all(newProcessingFiles.map(async ({ id, file }) => {
        try {
            let attachment: Attachment;
            const fileType = file.type;
            const fileName = file.name.toLowerCase();

            if (fileType.startsWith('image/')) {
                const data = await fileToBase64(file);
                attachment = { type: 'image', mimeType: fileType, data, name: file.name };
            } else if (fileType.startsWith('video/')) {
                const data = await fileToBase64(file);
                attachment = { type: 'video', mimeType: fileType, data, name: file.name };
            } else if (fileType.startsWith('audio/')) {
                const data = await fileToBase64(file);
                attachment = { type: 'audio', mimeType: fileType, data, name: file.name };
            } else if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
                const data = await fileToBase64(file);
                attachment = { type: 'file', mimeType: 'application/pdf', data, name: file.name };
            } else {
                // Robust Text / Code detection
                const isText = fileType.startsWith('text/') || 
                            /\.(txt|md|csv|json|js|ts|tsx|jsx|html|css|py|rb|java|c|cpp|h|xml|yaml|yml|log|ini|conf|sh|sql|env)$/i.test(fileName);
                
                if (isText) {
                    const text = await readFileText(file);
                    attachment = { type: 'text', mimeType: fileType || 'text/plain', data: text, name: file.name };
                } else {
                    // Try to read as text for unknown types (often code files have no mime type)
                    try {
                        const text = await readFileText(file);
                        // Heuristic: check for null bytes to avoid reading binary as text
                        if (text.indexOf('\0') !== -1) throw new Error("Binary detected");
                        
                        // If read succeeds and no null bytes, assume it's text content
                        attachment = { type: 'text', mimeType: 'text/plain', data: text, name: file.name };
                    } catch (e) {
                        // Fallback for true binary files
                        const data = await fileToBase64(file);
                        attachment = { type: 'file', mimeType: 'application/octet-stream', data, name: file.name };
                    }
                }
            }

            setAttachments(prev => [...prev, attachment]);
            successCount++;

        } catch (err) {
            console.error("File processing error", err);
            setFailedFiles(prev => [...prev, { id, name: file.name }]);
            failCount++;
        } finally {
            setProcessingFiles(prev => prev.filter(f => f.id !== id));
        }
    }));

    if (failCount > 0) {
         setFeedback({ visible: true, text: `${failCount} failed, ${successCount} attached`, type: 'error' });
    } else if (successCount > 0) {
         setFeedback({ visible: true, text: successCount > 1 ? `${successCount} files attached` : "File attached", type: 'success' });
    }

    if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    feedbackTimeout.current = setTimeout(() => {
      setFeedback(prev => ({ ...prev, visible: false }));
    }, 2000);
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveFailed = (id: string) => {
    setFailedFiles(prev => prev.filter(f => f.id !== id));
  };

  // Voice Input Logic (Browser Native)
  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setFeedback({ visible: true, text: "Listening...", type: 'listening' });
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setValue((prev) => {
        const val = prev.trim();
        return val ? `${val} ${transcript}` : transcript;
      });
      setFeedback({ visible: true, text: "Got it", type: 'success' });
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
      feedbackTimeout.current = setTimeout(() => {
        setFeedback(prev => ({ ...prev, visible: false }));
      }, 1500);
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      setFeedback({ visible: true, text: "Microphone Error", type: 'error' });
      if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
      feedbackTimeout.current = setTimeout(() => {
         setFeedback(prev => ({ ...prev, visible: false }));
      }, 2500);
    };

    recognition.onend = () => {
      setIsListening(false);
      setFeedback(prev => prev.type === 'listening' ? { ...prev, visible: false } : prev);
    };

    recognition.start();
  };

  const handleToggle = (
    type: 'rag' | 'thinking', 
    currentState: boolean | undefined, 
    callback: (() => void) | undefined
  ) => {
    if (!callback) return;
    callback();
    
    let text = "";
    if (type === 'rag') {
        text = !currentState ? "Knowledge base enabled, searching indexed documents..." : "Knowledge base disabled, using web search...";
    } else {
        text = !currentState ? "Deep Thinking Enabled" : "Deep Thinking Disabled";
    }
    
    setFeedback({ visible: true, text, type: 'default' });
    if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
    feedbackTimeout.current = setTimeout(() => {
      setFeedback(prev => ({ ...prev, visible: false }));
    }, 2500);
  };

  const handleFocusSelect = (mode: typeof FOCUS_MODES[0]) => {
    setFocusMode(mode);
    setIsFocusOpen(false);
  };

  const getFeedbackStyle = () => {
    switch (feedback.type) {
      case 'listening': return "bg-red-500 text-white shadow-lg shadow-red-500/30 ring-2 ring-red-400 ring-offset-2 ring-offset-white";
      case 'error': return "bg-amber-500 text-white shadow-lg shadow-amber-500/30";
      case 'success': return "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30";
      default: return "bg-slate-900 text-white shadow-lg shadow-slate-900/20";
    }
  };

  const getIconForType = (type: string, name: string) => {
    if (type.startsWith('image/')) return ImageIcon;
    if (type.startsWith('video/')) return Video;
    if (type.startsWith('audio/')) return Music;

    const ext = name.split('.').pop()?.toLowerCase() || '';

    if (['csv', 'xls', 'xlsx', 'ods', 'numbers'].includes(ext)) {
      return FileSpreadsheet;
    }
    
    if (['json', 'js', 'jsx', 'ts', 'tsx', 'py', 'rb', 'java', 'c', 'cpp', 'h', 'css', 'html', 'xml', 'yaml', 'yml', 'sql', 'sh', 'php', 'go', 'rs', 'env'].includes(ext)) {
      return FileCode;
    }

    if (['pdf', 'doc', 'docx', 'txt', 'md', 'rtf', 'odt', 'pages'].includes(ext)) {
      return FileText;
    }

    return FileGenericIcon;
  };

  const getIconColor = (type: string, name: string) => {
    if (type.startsWith('image/')) return 'text-purple-500';
    if (type.startsWith('video/')) return 'text-pink-500';
    if (type.startsWith('audio/')) return 'text-amber-500';

    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'pdf') return 'text-red-500';
    if (['doc', 'docx', 'pages'].includes(ext)) return 'text-blue-500';
    if (['xls', 'xlsx', 'csv', 'numbers'].includes(ext)) return 'text-emerald-600';
    if (['ppt', 'pptx', 'key'].includes(ext)) return 'text-orange-500';
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'text-yellow-600';
    
    return 'text-slate-500';
  };

  // Determine dropdown placement
  const menuPlacementClasses = isCompact 
    ? "bottom-full mb-2 origin-bottom-left" 
    : "top-full mt-2 origin-top-left";

  return (
    <div 
      className={`
        relative group bg-white border transition-all duration-300 ease-out w-full
        ${isCompact ? 'rounded-full px-4 py-3 shadow-sm border-slate-200' : 'rounded-[32px] p-4 border-slate-200'}
        ${isFocused ? 'ring-1 ring-brand-200 border-brand-300' : ''}
        ${isFocusOpen ? 'z-50 shadow-2xl ring-2 ring-brand-100 border-brand-300 scale-[1.01]' : 'shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]'}
      `}
      role="search"
    >
      {/* Dimmed Backdrop */}
      {isFocusOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/10 backdrop-blur-[1px] z-[-1]" 
          onClick={() => setIsFocusOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Feedback Toast */}
      <div 
        className={`absolute -top-14 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 pointer-events-none transform
          ${feedback.visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-95'}
        `}
        role="status"
        aria-live="polite"
      >
        <div className={`px-5 py-2.5 rounded-full flex items-center gap-3 whitespace-nowrap text-sm font-medium transition-colors duration-300 border border-white/10 backdrop-blur-md ${getFeedbackStyle()}`}>
          {feedback.type === 'listening' && <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>}
          {feedback.type === 'default' && <Database size={16} />}
          {feedback.type === 'error' && <AlertCircle size={16} />}
          {feedback.type === 'success' && <Check size={16} />}
          <span>{feedback.text}</span>
        </div>
      </div>

      <div className={`flex items-end gap-3 ${isCompact ? 'items-center' : ''}`}>
        {/* Context Indicator (if not web) */}
        {focusMode.id !== 'web' ? (
          <div className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-bold ${isCompact ? 'mb-0' : 'mb-0.5'} ${focusMode.bg} ${focusMode.color} select-none animate-in fade-in slide-in-from-left-2 whitespace-nowrap`}>
             <focusMode.icon size={14} aria-hidden="true" />
             <span className="hidden sm:inline-block">{focusMode.label}</span>
          </div>
        ) : isImageIntent ? (
           <div className={`flex items-center gap-2 mr-1 select-none animate-in fade-in slide-in-from-left-2 ${isCompact ? 'mb-0' : 'mb-0.5'}`}>
               <div className="relative h-8 w-8 bg-slate-100 rounded border border-slate-200 overflow-hidden shadow-sm">
                   <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full animate-shimmer"></div>
                   <div className="absolute inset-0 flex items-center justify-center">
                        <ImageIcon size={14} className="text-slate-300" />
                   </div>
               </div>
               {!isCompact && (
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Generating Image...</span>
               )}
           </div>
        ) : null}

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={focusMode.placeholder || placeholder}
          disabled={isProcessing}
          aria-label="Search query"
          aria-multiline="true"
          className={`
            bg-transparent border-none outline-none text-slate-800 placeholder:text-slate-400 resize-none flex-1
            ${isCompact ? 'h-6 py-0 text-sm' : 'min-h-[28px] max-h-[200px] text-lg font-medium py-1'}
          `}
          rows={1}
        />
        
        {/* Compact Mode Controls */}
        {isCompact && (
          <div className="flex items-center gap-2">
             <button 
                onClick={handleSend}
                disabled={!canSend}
                aria-label="Send search"
                className={`p-1.5 rounded-full transition-all ${canSend ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-300'}`}
             >
                <ArrowRight size={14} aria-hidden="true" />
             </button>
          </div>
        )}
      </div>

      {/* Active Focus Mode Description Subtitle */}
      {focusMode.id !== 'web' && !isCompact && (
          <div className={`mt-2 px-3 py-2 flex items-center gap-2 text-xs font-medium rounded-lg animate-in fade-in slide-in-from-top-1 ${focusMode.bg} ${focusMode.color}`}>
             <focusMode.icon size={14} className="flex-shrink-0" aria-hidden="true" />
             <span>{focusMode.description}</span>
          </div>
      )}

      {/* Attachments List */}
      {!isCompact && (attachments.length > 0 || processingFiles.length > 0 || failedFiles.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-2" role="list" aria-label="Attachments">
          {/* Success items */}
          {attachments.map((att, idx) => {
            const Icon = getIconForType(att.type, att.name);
            const iconColor = getIconColor(att.type, att.name);
            return (
              <div key={idx} role="listitem" className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg animate-fade-in group/att hover:border-slate-300 transition-colors">
                  <Icon size={16} className={iconColor} aria-hidden="true" />
                  <span className="text-xs font-medium truncate max-w-[150px] text-slate-700">{att.name}</span>
                  <CheckCircle2 size={14} className="text-emerald-500 animate-in zoom-in duration-300" aria-label="Uploaded successfully" />
                  <button 
                    onClick={() => handleRemoveAttachment(idx)} 
                    className="text-slate-400 hover:text-red-500 ml-1 p-0.5 rounded-full hover:bg-slate-200 transition-colors"
                    aria-label={`Remove ${att.name}`}
                  >
                      <X size={14} aria-hidden="true" />
                  </button>
              </div>
            )
          })}
          
          {/* Processing items */}
          {processingFiles.map((file) => (
             <div key={file.id} role="listitem" className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-brand-200 rounded-lg animate-pulse ring-1 ring-brand-100/50">
                <Loader2 size={14} className="text-brand-600 animate-spin" aria-hidden="true" />
                <span className="text-xs font-medium truncate max-w-[120px] text-slate-700">{file.name}</span>
                <span className="text-[10px] text-brand-500 font-bold uppercase tracking-wider" role="status">Processing</span>
             </div>
          ))}

          {/* Failed items */}
          {failedFiles.map((file) => (
             <div key={file.id} role="listitem" className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg animate-in fade-in slide-in-from-bottom-2">
                <AlertCircle size={14} className="text-red-500" aria-hidden="true" />
                <span className="text-xs font-medium truncate max-w-[120px] text-red-700">{file.name}</span>
                <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider" role="alert">Failed</span>
                <button 
                    onClick={() => handleRemoveFailed(file.id)} 
                    className="text-red-400 hover:text-red-600 ml-1 p-0.5 rounded-full hover:bg-red-100 transition-colors"
                    aria-label={`Dismiss failed upload for ${file.name}`}
                >
                    <X size={14} aria-hidden="true" />
                </button>
             </div>
          ))}
        </div>
      )}

      {/* Footer / Actions */}
      {!isCompact && (
        <div className="flex justify-between items-center mt-3 relative z-10">
          <div className="flex gap-2">
             
             {/* Focus Selector */}
             <div className="relative">
                  <button 
                    id="focus-menu-button"
                    onClick={() => setIsFocusOpen(!isFocusOpen)}
                    aria-haspopup="true"
                    aria-expanded={isFocusOpen}
                    aria-label="Select focus mode"
                    aria-controls="focus-menu"
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-all border ${
                        isFocusOpen || focusMode.id !== 'web' 
                        ? 'bg-slate-100 text-slate-900 border-slate-200' 
                        : 'bg-slate-50 text-slate-500 border-transparent hover:bg-slate-100'
                    }`}
                  >
                     <focusMode.icon size={14} className={focusMode.id !== 'web' ? focusMode.color : 'text-slate-500'} aria-hidden="true" />
                     <span>{focusMode.label}</span>
                     <ChevronDown size={12} className={`transition-transform ${isFocusOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>

                  {isFocusOpen && (
                      <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsFocusOpen(false)} aria-hidden="true" />
                      <div 
                        id="focus-menu"
                        className={`absolute left-0 w-72 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 z-20 overflow-hidden animate-in fade-in zoom-in-95 ${menuPlacementClasses}`}
                        role="menu"
                        aria-orientation="vertical"
                        aria-labelledby="focus-menu-button"
                        ref={focusMenuRef}
                      >
                          <div className="px-3 pb-2 pt-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 mb-1 mx-1" role="presentation">
                             Focus Mode
                          </div>
                          <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                            {FOCUS_MODES.map((mode) => (
                                <button
                                    key={mode.id}
                                    onClick={() => handleFocusSelect(mode)}
                                    role="menuitem"
                                    className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-all duration-200 group
                                        ${focusMode.id === mode.id ? 'bg-slate-50' : 'hover:bg-slate-50'}
                                    `}
                                >
                                    <div className={`mt-0.5 p-1.5 rounded-lg ${focusMode.id === mode.id ? 'bg-white shadow-sm ring-1 ring-slate-200' : 'bg-slate-100 group-hover:bg-white group-hover:shadow-sm'} transition-all ${mode.color}`}>
                                        <mode.icon size={16} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className={`text-sm font-semibold flex items-center gap-2 ${focusMode.id === mode.id ? 'text-slate-900' : 'text-slate-700'}`}>
                                            {mode.label}
                                            {focusMode.id === mode.id && <Check size={14} className="text-brand-600" />}
                                        </div>
                                        <div className="text-xs text-slate-500 leading-relaxed mt-0.5 font-medium opacity-80">
                                            {mode.description}
                                        </div>
                                    </div>
                                </button>
                            ))}
                          </div>
                      </div>
                      </>
                  )}
               </div>

             <input 
               type="file" 
               multiple
               ref={fileInputRef} 
               onChange={handleFileChange} 
               className="hidden" 
               accept="image/*,video/*,audio/*,.pdf,.txt,.md,.json,.csv,.js,.ts,.tsx,.py,.java,.c,.cpp,.h,.html,.css"
               tabIndex={-1}
               aria-hidden="true"
             />
             
             {/* Attach */}
             <div className="relative group/tooltip">
                 <button 
                    onClick={handleAttachClick} 
                    aria-label="Attach files"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 rounded-full transition-all"
                 >
                    <Paperclip size={14} strokeWidth={2.5} aria-hidden="true" />
                    <span>Attach</span>
                 </button>
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity whitespace-nowrap" role="tooltip">
                    PDF, Text, Images, Video, Audio
                 </div>
             </div>
             
             {/* RAG Toggle */}
             {onToggleRag && (
               <button 
                 onClick={() => handleToggle('rag', ragEnabled, onToggleRag)}
                 aria-pressed={ragEnabled}
                 aria-label={ragEnabled ? "Disable Knowledge Base" : "Enable Knowledge Base"}
                 className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors border ${
                    ragEnabled ? 'bg-brand-50 text-brand-700 border-brand-200' : 'bg-slate-50 text-slate-500 border-transparent hover:bg-slate-100'
                 }`}
               >
                 <Database size={14} aria-hidden="true" />
                 <span>RAG {ragEnabled ? 'On' : 'Off'}</span>
               </button>
             )}

             {/* Thinking Toggle */}
             {onToggleThinking && (
               <button 
                 onClick={() => handleToggle('thinking', thinkingEnabled, onToggleThinking)}
                 aria-pressed={thinkingEnabled}
                 aria-label={thinkingEnabled ? "Disable Deep Thinking" : "Enable Deep Thinking"}
                 className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-colors border ${
                    thinkingEnabled ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-slate-50 text-slate-500 border-transparent hover:bg-slate-100'
                 }`}
               >
                 <BrainCircuit size={14} aria-hidden="true" />
                 <span>Thinking {thinkingEnabled ? 'On' : 'Off'}</span>
               </button>
             )}
          </div>

          <div className="flex items-center gap-3">
             <button 
               onClick={handleVoiceInput}
               aria-label={isListening ? "Stop voice input" : "Start voice input"}
               aria-pressed={isListening}
               className={`p-2.5 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-slate-500 hover:bg-slate-100'}`}
             >
                 <Mic size={20} aria-hidden="true" />
             </button>
             <button 
                onClick={handleSend}
                disabled={!canSend}
                aria-label="Send search query"
                className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${canSend ? 'bg-brand-600 text-white hover:bg-brand-700 hover:scale-105' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
             >
               <ArrowRight size={16} aria-hidden="true" />
             </button>
          </div>
        </div>
      )}
    </div>
  );
};