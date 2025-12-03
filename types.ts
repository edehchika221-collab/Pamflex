

export interface Source {
  title: string;
  uri: string;
}

export interface Attachment {
  type: 'image' | 'video' | 'audio' | 'text' | 'file';
  mimeType: string;
  data: string; // Base64 string (raw) or text content
  name: string;
}

export interface StreamResult {
  text: string;
  sources?: Source[];
  generatedImage?: string;
  generatedVideo?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: Source[];
  isStreaming?: boolean;
  timestamp: number;
  attachments?: Attachment[];
  generatedImage?: string; // Base64 data uri
  generatedVideo?: string; // URI
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
}

export enum ViewState {
  HOME = 'HOME',
  CHAT = 'CHAT',
  DISCOVER = 'DISCOVER',
  LIBRARY = 'LIBRARY',
}

export interface RagSettings {
  enabled: boolean;
  topK: number;
  thinkingMode: boolean;
}