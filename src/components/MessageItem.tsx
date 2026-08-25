import React, { useState } from 'react';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ExternalLink,
  Download,
  RotateCcw,
  Globe,
  Sparkles,
  AlertTriangle,
  Settings as SettingsIcon,
} from 'lucide-react';
import { Message, FontSizePreference } from '../types';
import { AyonxLogo } from './AyonxLogo';

interface MessageItemProps {
  message: Message;
  onRegenerate?: () => void;
  onSwitchModelAndRetry?: (modelName: string) => void;
  onFillPrompt?: (prompt: string) => void;
  onOpenSettings?: () => void;
  fontSize?: FontSizePreference;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  onRegenerate,
  onSwitchModelAndRetry,
  onOpenSettings,
  fontSize = 'normal',
}) => {
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const isUser = message.role === 'user';
  const isError = !isUser && (message.content.startsWith('⚠️') || message.content.includes('API key') || message.content.includes('Quota') || message.content.includes('429'));

  const getFontSizeClass = () => {
    if (fontSize === 'small') return 'text-xs md:text-sm';
    if (fontSize === 'large') return 'text-base md:text-lg';
    return 'text-sm md:text-[15px]';
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = (codeText: string, id: string) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;

    if (isPlayingAudio) {
      synth.cancel();
      setIsPlayingAudio(false);
      return;
    }

    synth.cancel();
    const cleanText = message.content.replace(/[*#`_~\[\]]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    synth.speak(utterance);
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end space-y-2 w-full my-2 animate-slide-up-fade">
        {/* User image attachments */}
        {message.images && message.images.length > 0 && (
          <div className="flex gap-2 flex-wrap justify-end">
            {message.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt="User attachment"
                className="w-24 h-24 object-cover rounded-2xl border border-[#383838]"
              />
            ))}
          </div>
        )}

        {/* User Bubble */}
        <div className={`bg-[#F4F4F4] text-[#0D0D0D] ${getFontSizeClass()} px-4 py-2.5 rounded-2xl max-w-[85%] md:max-w-[70%] leading-relaxed border border-[#E5E5E5]`}>
          {message.content}
        </div>
      </div>
    );
  }

  // Assistant Generated Image
  if (message.isImageResponse && message.imageUrl) {
    return (
      <div
        className="flex items-start gap-3 max-w-[95%] md:max-w-[85%] animate-slide-up-fade"
      >
        <div className="w-7 h-7 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
          <AyonxLogo size={18} />
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-50 shadow-xs group relative w-full max-w-lg">
            <img
              src={message.imageUrl}
              alt={message.content || 'AI Visual'}
              className="w-full h-auto object-cover rounded-2xl"
            />
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition flex gap-2 bg-black/75 backdrop-blur-md p-1.5 rounded-xl shadow-xs">
              <a
                href={message.imageUrl}
                download="ayonx-visual.png"
                target="_blank"
                rel="noreferrer"
                className="p-1.5 hover:bg-white/20 rounded-lg text-white transition cursor-pointer"
                title="Download full resolution"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span className="text-emerald-600 flex items-center gap-1 font-medium">
              <Sparkles className="w-3 h-3" /> Image generated
            </span>
            <span className="text-zinc-500 italic truncate max-w-[260px]">
              {message.content}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-start gap-3 max-w-[95%] md:max-w-[85%] w-full animate-slide-up-fade"
    >
      {/* Bot Avatar Icon */}
      <div className="w-7 h-7 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center shrink-0 mt-0.5 text-xs text-[#0D0D0D]">
        🤖
      </div>

      <div className="flex-1 space-y-2 min-w-0">
        {/* Thinking Process Accordion */}
        {message.thinkingContent && (
          <div className="w-full space-y-1">
            <button
              onClick={() => setIsThinkingOpen(!isThinkingOpen)}
              className="flex items-center gap-1.5 text-xs font-medium text-[#676767] hover:text-[#0D0D0D] transition cursor-pointer"
            >
              <span>Thought for {message.thinkingSeconds ? `${message.thinkingSeconds.toFixed(1)}s` : 'a few seconds'}</span>
              {isThinkingOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {isThinkingOpen && (
              <div className="bg-[#F9F9F9] border-l-2 border-emerald-600 pl-3 py-1.5 text-xs text-[#676767] leading-relaxed font-mono whitespace-pre-wrap rounded-r-lg">
                {message.thinkingContent}
              </div>
            )}
          </div>
        )}

        {/* Assistant Content */}
        {isError ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-red-800 text-xs space-y-3 shadow-xs">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{message.content}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onSwitchModelAndRetry && (
                <button
                  onClick={() => onSwitchModelAndRetry('gemini-3.1-flash-lite')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-xs font-medium text-white transition cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Switch to Fast Flash Lite & Retry</span>
                </button>
              )}

              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-gray-100 text-xs font-medium text-[#0D0D0D] transition cursor-pointer shadow-xs border border-[#E5E5E5]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Try Again</span>
                </button>
              )}

              {onOpenSettings && (
                <button
                  onClick={onOpenSettings}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2F2F2F] border border-[#383838] hover:bg-[#383838] text-xs font-medium text-red-300 transition cursor-pointer shadow-xs"
                >
                  <SettingsIcon className="w-3.5 h-3.5" />
                  <span>Settings / API Key</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={`prose max-w-none text-[#0D0D0D] ${getFontSizeClass()} leading-relaxed select-text`}>
            {message.content ? (
              <Markdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeString = String(children).replace(/\n$/, '');
                    const codeId = Math.random().toString(36).substring(7);

                    if (!inline && match) {
                      return (
                        <div className="my-3 rounded-xl overflow-hidden border border-[#E5E5E5] bg-[#F9F9F9] shadow-xs">
                          <div className="flex items-center justify-between px-3 py-1.5 bg-[#F4F4F4] border-b border-[#E5E5E5] text-xs text-[#676767] select-none">
                            <span className="font-mono lowercase">{match[1]}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(codeString, codeId)}
                              className="flex items-center gap-1 text-[#676767] hover:text-[#0D0D0D] transition cursor-pointer"
                            >
                              {copiedCodeId === codeId ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-600 text-xs">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span className="text-xs">Copy code</span>
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="p-4 text-xs overflow-x-auto font-mono text-[#ECECEC]">
                            <code className={className} {...props}>
                              {children}
                            </code>
                          </pre>
                        </div>
                      );
                    }
                    return (
                      <code
                        className="bg-[#2F2F2F] text-[#ECECEC] px-1.5 py-0.5 rounded text-xs font-mono border border-[#383838]"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </Markdown>
            ) : null}
          </div>
        )}

        {/* Web Grounding Citations */}
        {message.sources && message.sources.length > 0 && (
          <div className="space-y-1 pt-1.5">
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
              <Globe className="w-3.5 h-3.5" />
              <span>Sources</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {message.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F4F4F4] hover:bg-[#EBEBEB] border border-[#E5E5E5] text-xs text-[#676767] hover:text-[#0D0D0D] transition group cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3 text-[#8E8E8E] group-hover:text-emerald-700" />
                  <span className="truncate max-w-[200px]">{source.title || source.url}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Action Toolbar */}
        {!message.isStreaming && !isError && message.content && (
          <div className="flex items-center gap-0.5 pt-1">
            <button
              onClick={handleCopyMessage}
              title="Copy message"
              className="p-1 rounded-md text-[#676767] hover:text-[#0D0D0D] hover:bg-[#F4F4F4] transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={handleToggleSpeech}
              title={isPlayingAudio ? 'Stop reading' : 'Read aloud'}
              className="p-1 rounded-md text-[#676767] hover:text-[#0D0D0D] hover:bg-[#F4F4F4] transition cursor-pointer"
            >
              {isPlayingAudio ? (
                <VolumeX className="w-3.5 h-3.5 text-red-600" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            {onRegenerate && (
              <button
                onClick={onRegenerate}
                title="Regenerate response"
                className="p-1.5 rounded-lg text-[#AFAFAF] hover:text-[#ECECEC] hover:bg-[#2F2F2F] transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};




