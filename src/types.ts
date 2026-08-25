export interface GroundingSource {
  title: string;
  url: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  images?: string[];
  isImageResponse?: boolean;
  imageUrl?: string;
  isThinking?: boolean;
  thinkingSeconds?: number;
  thinkingContent?: string;
  sources?: GroundingSource[];
  timestamp: number;
  isStreaming?: boolean;
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: Message[];
  model: string;
}

export type ResponseTone = 'balanced' | 'concise' | 'creative' | 'analytical';
export type ReasoningDepth = 'auto' | 'deep' | 'fast';
export type FontSizePreference = 'small' | 'normal' | 'large';

export interface AppSettings {
  model: string;
  enableThinking: boolean;
  enableSearch: boolean;
  systemPrompt: string;
  voiceName: string;
  speechRate: number;
  temperature: number;
  responseTone: ResponseTone;
  reasoningDepth: ReasoningDepth;
  fontSize: FontSizePreference;
  autoScroll: boolean;
  soundEffects: boolean;
  entryAnimation?: boolean;
  customApiKey?: string;
}
