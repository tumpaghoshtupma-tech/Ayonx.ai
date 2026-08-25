import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  ArrowUp,
  Mic,
  MicOff,
  X,
  Paperclip,
  Sparkles,
} from 'lucide-react';
import { AppSettings } from '../types';

interface InputDockProps {
  inputPrompt: string;
  setInputPrompt: (value: string) => void;
  onSubmit: (prompt: string, images?: string[]) => void;
  onOpenImageModal: () => void;
  onOpenSettings: () => void;
  onOpenVoiceModal: () => void;
  settings: AppSettings;
  isLoading: boolean;
}

export const InputDock: React.FC<InputDockProps> = ({
  inputPrompt,
  setInputPrompt,
  onSubmit,
  onOpenImageModal,
  onOpenVoiceModal,
  isLoading,
}) => {
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [isListeningSpeech, setIsListeningSpeech] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const speechRecognitionRef = useRef<any>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [inputPrompt]);

  // Setup Web Speech API for inline mic button
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setInputPrompt(transcript);
      };

      recognition.onend = () => {
        setIsListeningSpeech(false);
      };

      recognition.onerror = () => {
        setIsListeningSpeech(false);
      };

      speechRecognitionRef.current = recognition;
    }
  }, [setInputPrompt]);

  const toggleMicListening = () => {
    if (!speechRecognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListeningSpeech) {
      speechRecognitionRef.current.stop();
      setIsListeningSpeech(false);
    } else {
      try {
        speechRecognitionRef.current.start();
        setIsListeningSpeech(true);
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const handleSend = () => {
    const trimmed = inputPrompt.trim();
    if ((!trimmed && attachedImages.length === 0) || isLoading) {
      return;
    }
    const currentImages = attachedImages.length > 0 ? [...attachedImages] : undefined;
    onSubmit(trimmed, currentImages);
    setInputPrompt('');
    setAttachedImages([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setAttachedImages((prev) => [...prev, event.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    });

    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setAttachedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const canSend = (Boolean(inputPrompt.trim()) || attachedImages.length > 0) && !isLoading;

  return (
    <div className="p-3 w-full max-w-[760px] mx-auto sticky bottom-0 z-20 bg-white">
      {/* Attached image preview tags */}
      {attachedImages.length > 0 && (
        <div className="flex gap-2 p-2 mb-2 bg-[#F4F4F4] border border-[#E5E5E5] rounded-2xl overflow-x-auto">
          {attachedImages.map((img, idx) => (
            <div key={idx} className="relative group shrink-0">
              <img
                src={img}
                alt="Attached preview"
                className="w-12 h-12 object-cover rounded-xl border border-[#E5E5E5]"
              />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#0D0D0D] text-white rounded-full flex items-center justify-center shadow hover:bg-black transition cursor-pointer"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Box */}
      <div className="bg-[#F4F4F4] border border-[#E5E5E5] rounded-2xl p-1.5 px-3 flex flex-col gap-1 transition focus-within:border-[#B4B4B4] focus-within:bg-white shadow-xs">
        {/* Main Textarea */}
        <textarea
          ref={textareaRef}
          id="prompt-input"
          rows={1}
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message ChatGPT..."
          className="w-full bg-transparent border-none outline-none text-[#0D0D0D] placeholder-[#8E8E8E] px-2 py-2 text-[14px] resize-none leading-relaxed max-h-32"
        />

        {/* Action Toolbar */}
        <div className="flex items-center justify-between px-1 pb-0.5">
          {/* Left: Attachments */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onOpenImageModal}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#676767] hover:bg-[#EBEBEB] hover:text-[#0D0D0D] transition duration-150 cursor-pointer"
              title="Generate Image"
            >
              <Plus className="w-4 h-4" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#676767] hover:bg-[#EBEBEB] hover:text-[#0D0D0D] transition duration-150 cursor-pointer"
              title="Attach file"
            >
              <Paperclip className="w-4 h-4" />
            </button>
          </div>

          {/* Right: Mic, Voice, Send */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMicListening}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition duration-150 cursor-pointer ${
                isListeningSpeech ? 'bg-red-600 text-white animate-pulse' : 'text-[#676767] hover:bg-[#EBEBEB] hover:text-[#0D0D0D]'
              }`}
              title="Voice input"
            >
              {isListeningSpeech ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenVoiceModal}
              className="h-7 rounded-full bg-[#EBEBEB] text-[#0D0D0D] px-2.5 flex items-center gap-1 text-xs font-medium hover:bg-[#E0E0E0] transition duration-150 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" /> Voice
            </button>
            <button
              id="send-message-btn"
              type="button"
              onClick={handleSend}
              disabled={!canSend}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition duration-150 ${
                canSend
                  ? 'bg-[#000000] text-white hover:bg-[#212121] cursor-pointer shadow-xs active:scale-95'
                  : 'bg-[#E5E5E5] text-[#A6A6A6] cursor-not-allowed opacity-70'
              }`}
              title="Send message"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
      <div className="text-[11px] text-center text-[#8E8E8E] mt-1.5">
        ChatGPT can make mistakes. Check important info.
      </div>
    </div>
  );
};
