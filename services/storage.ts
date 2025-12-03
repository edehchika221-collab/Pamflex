
import { Message, SearchHistoryItem } from '../types';

const STORAGE_KEY = 'pamflex_saved_messages';
const HISTORY_KEY = 'pamflex_search_history';
const STORAGE_EVENT = 'pamflex_storage_update';

export const getSavedMessages = (): Message[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    console.error("Failed to read saved messages", e);
    return [];
  }
};

export const toggleMessageSave = (message: Message): boolean => {
  try {
    const saved = getSavedMessages();
    const exists = saved.some(m => m.id === message.id);
    
    let newSaved;
    if (exists) {
      newSaved = saved.filter(m => m.id !== message.id);
    } else {
      // Add to top, ensuring we store a clean copy without transient states
      const msgToSave = { ...message, isStreaming: false };
      newSaved = [msgToSave, ...saved];
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSaved));
    
    // Dispatch custom event for real-time UI updates across components
    window.dispatchEvent(new Event(STORAGE_EVENT));
    
    return !exists; // Returns true if added, false if removed
  } catch (e) {
    console.error("Failed to toggle save message", e);
    return false;
  }
};

export const checkIsSaved = (id: string): boolean => {
   try {
     const saved = getSavedMessages();
     return saved.some(m => m.id === id);
   } catch (e) {
     return false;
   }
};

// --- History Management ---

export const getSearchHistory = (): SearchHistoryItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const history = localStorage.getItem(HISTORY_KEY);
    return history ? JSON.parse(history) : [];
  } catch (e) {
    console.error("Failed to read search history", e);
    return [];
  }
};

export const addToHistory = (query: string) => {
  if (!query || !query.trim()) return;
  try {
    const history = getSearchHistory();
    const normalizedQuery = query.trim();
    
    // Remove duplicates of the same query to keep list clean, move to top
    const filtered = history.filter(h => h.query.toLowerCase() !== normalizedQuery.toLowerCase());
    
    const newItem: SearchHistoryItem = {
      id: Date.now().toString(),
      query: normalizedQuery,
      timestamp: Date.now(),
    };
    
    // Limit to 20 items
    const newHistory = [newItem, ...filtered].slice(0, 20);
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch (e) {
    console.error("Failed to add to history", e);
  }
};

export const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
    window.dispatchEvent(new Event(STORAGE_EVENT));
};

export const subscribeToStorageUpdates = (callback: () => void): () => void => {
  window.addEventListener(STORAGE_EVENT, callback);
  // Also listen to native storage event for cross-tab sync
  window.addEventListener('storage', callback);
  
  return () => {
    window.removeEventListener(STORAGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};