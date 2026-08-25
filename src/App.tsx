/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, SquarePen, Settings, Image as ImageIcon, MessageSquare, Trash2, X, Compass, Code2, Home, Clock, Library, Star } from 'lucide-react';
import { Conversation, Message, AppSettings } from './types';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { ImageGenModal } from './components/ImageGenModal';
import { VoiceModal } from './components/VoiceModal';
import { MessageItem } from './components/MessageItem';
import { InputDock } from './components/InputDock';
import { ThinkingIndicator } from './components/ThinkingIndicator';
import { AyonxLogo } from './components/AyonxLogo';
import { HeroSection } from './components/HeroSection';
import { HomeSuggestions } from './components/HomeSuggestions';

const DEFAULT_WELCOME_CONVERSATION: Conversation = {
  id: 'conv-welcome-init',
  title: 'স্বাগতম ও পরিচিতি ✨',
  updatedAt: Date.now(),
  model: 'gemini-3.1-flash-lite',
  messages: [
    {
      id: 'msg-welcome-bot',
      role: 'assistant',
      content: 'হ্যালো! আমি **Ayonx** 😊✨ আপনার বন্ধুসুলভ ও পার্সোনাল এআই অ্যাসিস্ট্যান্ট।\n\nআপনি আমাকে যেকোনো প্রশ্ন জিজ্ঞাসা করতে পারেন, কোড লেখা বা ডিবাগ করা, সুন্দর ছবি তৈরি করা কিংবা যেকোনো বিষয়ে বাংলায় আড্ডা দিতে পারেন! 💖🤝\n\nআজকে আমি আপনাকে কী বিষয়ে সাহায্য করতে পারি? আপনার মাথায় কি কোনো বিশেষ প্রশ্ন বা আইডিয়া আছে? 🌸',
      timestamp: Date.now(),
    },
  ],
};

const STORAGE_KEYS = {
  CONVERSATIONS: 'gemini_agent_conversations',
  ACTIVE_CONV: 'gemini_agent_active_conv',
  SETTINGS: 'gemini_agent_settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  model: 'gemini-3.1-flash-lite',
  enableThinking: false,
  enableSearch: false,
  systemPrompt: 'You are Ayonx, a friendly, warm, and natural personal AI assistant. You always speak in Bangla (বাংলায় কথা বলো), but you can use English when needed (যেমন টেকনিক্যাল টার্ম বা প্রয়োজনে ইংরেজি). You are extremely friendly and warm, and you use emojis (😊✨💖) to express feelings and emotions. After answering every question, always ask a relevant follow-up question or prompt the user about the next topic so the conversation flows naturally.',
  voiceName: 'Kore',
  speechRate: 1.0,
  temperature: 0.7,
  responseTone: 'balanced',
  reasoningDepth: 'auto',
  fontSize: 'normal',
  autoScroll: true,
  soundEffects: true,
  entryAnimation: true,
};

// Play subtle web audio completion chime
function playCompletionTone() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Ignore audio context autoplay restriction
  }
}

// Format API / network error messages into friendly readable text
function formatErrorMessage(error: any): string {
  if (!error) return 'An unexpected error occurred. Please try again.';
  let msg = typeof error === 'string' ? error : error.message || '';

  // Try extracting inner json if present
  try {
    const jsonMatch = msg.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed?.error?.message) {
        try {
          const inner = JSON.parse(parsed.error.message);
          if (inner?.error?.message) {
            msg = inner.error.message;
          }
        } catch {
          msg = parsed.error.message;
        }
      }
    }
  } catch {
    // keep msg as is
  }

  const lower = msg.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('api key not valid') || lower.includes('invalid api key')) {
    return 'Invalid API Key: Please open Ayonx Settings (top selector or ⚙️) and enter a valid Google Gemini API key.';
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('exceeded your current quota') || lower.includes('rate limit') || lower.includes('quota')) {
    return 'Ayonx Quota Reached (429): Your free-tier quota for this model is currently exhausted. Try switching to "Ayonx 3.1 Flash Lite" or "Ayonx Flash Latest" in Settings, or wait a moment for the quota window to reset.';
  }
  if (lower.includes('503') || lower.includes('high demand') || lower.includes('unavailable')) {
    return 'The AI engine is experiencing high temporary demand. Please tap "Regenerate" or switch model.';
  }
  if (lower.includes('gemini_api_key') || lower.includes('not configured')) {
    return 'API key is not configured. Please add your key in the Settings modal or workspace environment.';
  }

  return msg || 'Failed to communicate with Ayonx. Please try again.';
}

// ... (KEEP STORAGE_KEYS, DEFAULT_SETTINGS, playCompletionTone, formatErrorMessage as they are)

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return [DEFAULT_WELCOME_CONVERSATION];
    } catch {
      return [DEFAULT_WELCOME_CONVERSATION];
    }
  });

  const [activeConversationId, setActiveConversationId] = useState<string | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_CONV);
    return saved || 'conv-welcome-init';
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Modals state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const chatFeedRef = useRef<HTMLDivElement>(null);

  // Persist conversations
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
    } catch (err) {
      console.warn('Failed to save conversations to localStorage', err);
    }
  }, [conversations]);

  // Persist active conversation ID
  useEffect(() => {
    if (activeConversationId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CONV, activeConversationId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_CONV);
    }
  }, [activeConversationId]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (err) {
      console.warn('Failed to save settings', err);
    }
  }, [settings]);

  // Auto-scroll chat feed
  const scrollToBottom = () => {
    if (settings.autoScroll && chatFeedRef.current) {
      chatFeedRef.current.scrollTo({
        top: chatFeedRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeConversationId);
  const currentMessages = activeConversation ? activeConversation.messages : [];

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, isLoading]);

  // Start new chat thread
  const handleNewChat = () => {
    setActiveConversationId(null);
    setInputPrompt('');
  };

  // Select a conversation from sidebar
  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  // Delete conversation
  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  // Clear all conversations
  const handleClearAllConversations = () => {
    setConversations([]);
    setActiveConversationId(null);
    localStorage.removeItem(STORAGE_KEYS.CONVERSATIONS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_CONV);
  };

  // Handle direct prompt filling from suggestions/recents
  const handleFillPrompt = (prompt: string, autoSubmit: boolean = false) => {
    if (autoSubmit) {
      handleSendMessage(prompt);
    } else {
      setInputPrompt(prompt);
    }
  };

  // Handle Image Generation
  const handleGenerateImage = async (prompt: string, aspectRatio: string = '1:1') => {
    const userMsgId = 'user-' + Date.now();
    const botMsgId = 'bot-' + (Date.now() + 1);

    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: `/image ${prompt}`,
      timestamp: Date.now(),
    };

    const initialBotMessage: Message = {
      id: botMsgId,
      role: 'assistant',
      content: prompt,
      isImageResponse: true,
      isStreaming: true,
      timestamp: Date.now(),
    };

    let targetConvId = activeConversationId;
    if (!targetConvId) {
      targetConvId = 'conv-' + Date.now();
      const newConv: Conversation = {
        id: targetConvId,
        title: prompt.slice(0, 30) + '...',
        updatedAt: Date.now(),
        messages: [userMessage, initialBotMessage],
        model: settings.model,
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(targetConvId);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, userMessage, initialBotMessage],
              }
            : c
        )
      );
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(settings.customApiKey ? { 'X-goog-api-key': settings.customApiKey } : {}),
        },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          apiKey: settings.customApiKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image');
      }

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === botMsgId
                    ? {
                        ...m,
                        imageUrl: data.imageUrl,
                        isStreaming: false,
                      }
                    : m
                ),
              }
            : c
        )
      );
    } catch (error: any) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === botMsgId
                    ? {
                        ...m,
                        isImageResponse: false,
                        isStreaming: false,
                        content: `⚠️ **Image Generation Notice:** ${formatErrorMessage(error)}`,
                      }
                    : m
                ),
              }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Main Send Message Handler
  const handleSendMessage = async (text: string, images?: string[], overrideModel?: string) => {
    if (!text.trim() && (!images || images.length === 0)) return;

    const activeModel = overrideModel || settings.model;

    // Check if it's an image command
    if (text.toLowerCase().startsWith('/image')) {
      const imgPrompt = text.replace(/^\/image/i, '').trim();
      if (imgPrompt) {
        handleGenerateImage(imgPrompt);
        return;
      }
    }

    const userMsgId = 'user-' + Date.now();
    const botMsgId = 'bot-' + (Date.now() + 1);

    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: text,
      images,
      timestamp: Date.now(),
    };

    const initialBotMessage: Message = {
      id: botMsgId,
      role: 'assistant',
      content: '',
      isStreaming: true,
      isThinking: settings.enableThinking,
      thinkingContent: settings.enableThinking
        ? `1. Analyzing query intent: "${text.slice(0, 50)}..."\n2. Consulting knowledge base and logic chains...\n3. Synthesizing structured response.`
        : undefined,
      thinkingSeconds: settings.enableThinking ? 1.2 : undefined,
      timestamp: Date.now(),
    };

    let targetConvId = activeConversationId;
    let existingMessages: Message[] = [];

    if (!targetConvId) {
      targetConvId = 'conv-' + Date.now();
      const newConv: Conversation = {
        id: targetConvId,
        title: text.slice(0, 32) || 'Image Analysis',
        updatedAt: Date.now(),
        messages: [userMessage, initialBotMessage],
        model: activeModel,
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(targetConvId);
      existingMessages = [userMessage];
    } else {
      const currentConv = conversations.find((c) => c.id === targetConvId);
      existingMessages = currentConv ? [...currentConv.messages, userMessage] : [userMessage];

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, userMessage, initialBotMessage],
              }
            : c
        )
      );
    }

    setIsLoading(true);
    const startTime = Date.now();

    try {
      const apiMessages = existingMessages.map((m) => ({
        role: m.role,
        content: m.content,
        images: m.images,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(settings.customApiKey ? { 'X-goog-api-key': settings.customApiKey } : {}),
        },
        body: JSON.stringify({
          messages: apiMessages,
          model: activeModel,
          enableThinking: settings.enableThinking,
          enableSearch: settings.enableSearch,
          systemPrompt: settings.systemPrompt,
          temperature: settings.temperature,
          responseTone: settings.responseTone,
          reasoningDepth: settings.reasoningDepth,
          stream: true,
          apiKey: settings.customApiKey,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with status ${response.status}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported in response');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      let streamError: string | null = null;
      let groundingSources: Array<{ title: string; url: string }> = [];
      let sseBuffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const parts = sseBuffer.split('\n\n');
        // Keep the last incomplete part in sseBuffer
        sseBuffer = parts.pop() || '';

        for (const part of parts) {
          const lines = part.split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data:')) {
              const jsonPayload = trimmed.replace(/^data:\s*/, '');
              if (!jsonPayload) continue;

              try {
                const data = JSON.parse(jsonPayload);
                if (data.type === 'chunk' && data.text) {
                  accumulatedText += data.text;
                  const elapsedSeconds = (Date.now() - startTime) / 1000;

                  setConversations((prev) =>
                    prev.map((c) =>
                      c.id === targetConvId
                        ? {
                            ...c,
                            messages: c.messages.map((m) =>
                              m.id === botMsgId
                                ? {
                                    ...m,
                                    content: accumulatedText,
                                    thinkingSeconds: elapsedSeconds,
                                  }
                                : m
                            ),
                          }
                        : c
                    )
                  );
                } else if (data.type === 'done') {
                  if (data.fullText && !accumulatedText) {
                    accumulatedText = data.fullText;
                  }
                  if (data.sources) {
                    groundingSources = data.sources;
                  }
                } else if (data.type === 'error') {
                  streamError = data.error || 'Failed to complete generation';
                }
              } catch (parseErr) {
                console.warn('Non-fatal SSE chunk parse warning:', parseErr);
              }
            }
          }
        }
      }

      // Check if any leftover in sseBuffer
      if (sseBuffer.trim()) {
        const lines = sseBuffer.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data:')) {
            const jsonPayload = trimmed.replace(/^data:\s*/, '');
            if (jsonPayload) {
              try {
                const data = JSON.parse(jsonPayload);
                if (data.type === 'chunk' && data.text) {
                  accumulatedText += data.text;
                } else if (data.type === 'done' && data.fullText && !accumulatedText) {
                  accumulatedText = data.fullText;
                } else if (data.type === 'error') {
                  streamError = data.error;
                }
              } catch {}
            }
          }
        }
      }

      if (streamError && !accumulatedText.trim()) {
        throw new Error(streamError);
      }

      const finalElapsed = (Date.now() - startTime) / 1000;

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === botMsgId
                    ? {
                        ...m,
                        content: accumulatedText || 'I am ready to help. Please ask your question again.',
                        isStreaming: false,
                        sources: groundingSources.length > 0 ? groundingSources : undefined,
                        thinkingSeconds: finalElapsed,
                      }
                    : m
                ),
              }
            : c
        )
      );

      if (settings.soundEffects) {
        playCompletionTone();
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === botMsgId
                    ? {
                        ...m,
                        content: `⚠️ ${formatErrorMessage(err)}`,
                        isStreaming: false,
                      }
                    : m
                ),
              }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Voice Chat Direct Helper
  const handleSendVoiceMessage = async (voiceText: string): Promise<string> => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(settings.customApiKey ? { 'X-goog-api-key': settings.customApiKey } : {}),
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: voiceText }],
          model: settings.model,
          enableThinking: false,
          enableSearch: settings.enableSearch,
          systemPrompt: settings.systemPrompt,
          temperature: settings.temperature,
          responseTone: settings.responseTone,
          stream: false,
          apiKey: settings.customApiKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      // Also add to chat history
      handleSendMessage(voiceText);
      return data.text || 'Understood.';
    } catch (err: any) {
      return 'Sorry, I could not complete your request.';
    }
  };

  // Switch model and retry
  const handleSwitchModelAndRetry = (newModel: string) => {
    const updatedSettings = { ...settings, model: newModel };
    setSettings(updatedSettings);
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updatedSettings));
    if (!activeConversation || activeConversation.messages.length === 0) return;
    const lastUserMsg = [...activeConversation.messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      handleSendMessage(lastUserMsg.content, lastUserMsg.images, newModel);
    }
  };

  // Regenerate last assistant response
  const handleRegenerate = () => {
    if (!activeConversation || activeConversation.messages.length === 0) return;
    const lastUserMsg = [...activeConversation.messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      handleSendMessage(lastUserMsg.content, lastUserMsg.images);
    }
  };

  const isStreamingWithoutContent =
    isLoading &&
    currentMessages.length > 0 &&
    currentMessages[currentMessages.length - 1].role === 'assistant' &&
    !currentMessages[currentMessages.length - 1].content;

  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)] h-[100dvh] w-screen flex overflow-hidden select-none">
      {/* Sidebar Drawer */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onNewChat={handleNewChat}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
        onFillPrompt={handleFillPrompt}
        onOpenImageModal={() => setIsImageModalOpen(true)}
      />

      {/* Settings/Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(newSettings) => setSettings(newSettings)}
        conversations={conversations}
        onClearAllConversations={handleClearAllConversations}
      />

      {/* Image Gen Modal */}
      <ImageGenModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onGenerate={handleGenerateImage}
      />

      {/* Voice Mode Modal */}
      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSendVoiceMessage={handleSendVoiceMessage}
        voiceName={settings.voiceName}
      />

      {/* Main App Container */}
      <main className="flex-1 flex flex-col h-full bg-[var(--bg-primary)] relative overflow-hidden">
        {/* Top Header */}
        <Header
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onNewChat={handleNewChat}
          settings={settings}
        />

        {/* Message Feed Area */}
        <div
          ref={chatFeedRef}
          id="chat-feed"
          className="flex-1 overflow-y-auto px-4 md:px-5 py-4 space-y-6 max-w-[760px] mx-auto w-full"
        >
          {currentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 my-auto min-h-[50vh]">
              <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center text-xl mb-3 shadow-xs">
                🤖
              </div>
              <h1 className="text-xl md:text-2xl font-semibold text-[#0D0D0D]">What can I help with today?</h1>
              <p className="text-[#676767] mt-1.5 text-xs max-w-sm">Ask anything, write & debug code, analyze docs, or generate visuals.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6 w-full max-w-[480px]">
                {[
                  { label: "Create an image", prompt: "Create an image of..." },
                  { label: "Write & debug code", prompt: "Write code to..." },
                  { label: "Explain a concept", prompt: "Explain how..." },
                  { label: "বাংলায় সাহায্য করো", prompt: "আমাকে সাহায্য করো..." }
                ].map((s) => (
                  <button
                    key={s.label}
                    onClick={() => handleFillPrompt(s.prompt)}
                    className="h-9 px-3 rounded-lg bg-white border border-[#E5E5E5] hover:bg-[#F4F4F4] transition text-xs font-medium text-[#0D0D0D] text-left truncate flex items-center justify-between cursor-pointer"
                  >
                    <span>{s.label}</span>
                    <span className="text-[#8E8E8E] text-[10px]">➔</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {currentMessages.map((msg) => {
                if (msg.role === 'assistant' && !msg.content && msg.isStreaming) return null;
                return (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    fontSize={settings.fontSize}
                    onRegenerate={msg.role === 'assistant' ? handleRegenerate : undefined}
                    onSwitchModelAndRetry={handleSwitchModelAndRetry}
                    onFillPrompt={handleFillPrompt}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                  />
                );
              })}
              {(isStreamingWithoutContent || (isLoading && currentMessages[currentMessages.length - 1]?.role === 'user')) && (
                <ThinkingIndicator model={settings.model} />
              )}
            </>
          )}
        </div>

        {/* Bottom Input Dock */}
        <InputDock
          inputPrompt={inputPrompt}
          setInputPrompt={setInputPrompt}
          onSubmit={handleSendMessage}
          onOpenImageModal={() => setIsImageModalOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
          settings={settings}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}
