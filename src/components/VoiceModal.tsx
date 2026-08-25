import React, { useEffect, useState, useRef } from 'react';
import { X, Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendVoiceMessage: (text: string) => Promise<string>;
  voiceName: string;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  onSendVoiceMessage,
  voiceName,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastAgentReply, setLastAgentReply] = useState('');
  const [isMuted, setIsMuted] = useState(false);

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript(currentText);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setLastAgentReply('Hello! I am Ayonx. How can I help you today?');
      speakText('Hello! I am Ayonx. How can I help you today?');
    } else {
      if (recognitionRef.current) recognitionRef.current.abort();
      if (synthRef.current) synthRef.current.cancel();
    }
  }, [isOpen]);

  const speakText = (text: string) => {
    if (!synthRef.current || isMuted) return;
    synthRef.current.cancel();

    // Clean markdown before speaking
    const cleanText = text.replace(/[*#`_~\[\]]/g, '').slice(0, 300);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick matching voice if available
    const voices = synthRef.current.getVoices();
    const englishVoice = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural'))
    );
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      // Auto start listening after agent finishes speaking
      startListening();
    };
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  const startListening = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
    if (recognitionRef.current) {
      try {
        setTranscript('');
        recognitionRef.current.start();
      } catch {
        // Recognition might already be active
      }
    }
  };

  const stopListeningAndSend = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);

    if (transcript.trim()) {
      const userText = transcript.trim();
      setTranscript('');
      setLastAgentReply('Thinking...');
      try {
        const reply = await onSendVoiceMessage(userText);
        setLastAgentReply(reply);
        speakText(reply);
      } catch (err: any) {
        setLastAgentReply('Sorry, I encountered an error.');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="voice-modal"
      className="fixed inset-0 bg-white/95 backdrop-blur-md z-50 flex flex-col justify-between p-6 items-center animate-in fade-in duration-200"
    >
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#10a37f] flex items-center justify-center text-white text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold text-zinc-900">Ayonx Live Voice</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (synthRef.current && !isMuted) synthRef.current.cancel();
              setIsMuted(!isMuted);
            }}
            className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Visual Audio Wave Orb (ChatGPT style pulsing sphere) */}
      <div className="flex flex-col items-center justify-center my-auto text-center max-w-md px-4 space-y-6">
        <div className="relative flex items-center justify-center">
          {/* Animated Glow Rings */}
          <div
            className={`absolute w-44 h-44 rounded-full bg-emerald-400/20 blur-2xl transition-all duration-500 ${
              isSpeaking || isListening ? 'scale-125 opacity-100' : 'scale-90 opacity-30'
            }`}
          />
          <div
            className={`w-36 h-36 rounded-full bg-zinc-50 border border-zinc-200 shadow-xl flex flex-col items-center justify-center relative transition-transform duration-300 ${
              isSpeaking ? 'ring-4 ring-emerald-500/40 scale-105' : isListening ? 'ring-4 ring-blue-500/40 scale-105' : ''
            }`}
          >
            <Sparkles className="w-6 h-6 text-emerald-600 mb-1" />
            <div className="flex items-center gap-1 h-6">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full ${
                    isSpeaking
                      ? 'bg-emerald-500'
                      : isListening
                      ? 'bg-blue-500'
                      : 'bg-zinc-400'
                  }`}
                  style={{
                    height: isSpeaking || isListening ? `${12 + (i % 3) * 8}px` : '6px',
                    animation: isSpeaking || isListening ? `wave 0.8s ease-in-out infinite alternate ${i * 0.15}s` : 'none',
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-zinc-500 mt-1">
              {isSpeaking ? 'Ayonx Speaking' : isListening ? 'Listening...' : 'Ready'}
            </span>
          </div>
        </div>

        {/* Live Subtitles / Transcripts */}
        <div className="min-h-[80px] w-full bg-zinc-50 border border-zinc-200 rounded-2xl p-4 flex flex-col justify-center shadow-xs">
          {isListening && transcript ? (
            <p className="text-sm font-medium text-emerald-700 italic">"{transcript}"</p>
          ) : isListening ? (
            <p className="text-xs text-zinc-500">Listening to your voice... Speak now</p>
          ) : lastAgentReply ? (
            <p className="text-xs text-zinc-800 line-clamp-3 leading-relaxed">
              {lastAgentReply}
            </p>
          ) : (
            <p className="text-xs text-zinc-400">Tap the button below to talk</p>
          )}
        </div>
      </div>

      {/* Control Dock */}
      <div className="w-full max-w-md flex items-center justify-center gap-4 pb-4">
        {isListening ? (
          <button
            onClick={stopListeningAndSend}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-medium px-6 py-2.5 rounded-full shadow-lg transition active:scale-95 cursor-pointer text-sm"
          >
            <MicOff className="w-4 h-4" />
            <span>Send Audio</span>
          </button>
        ) : (
          <button
            onClick={startListening}
            className="flex items-center gap-2 bg-black hover:bg-zinc-800 text-white font-semibold px-7 py-3 rounded-full shadow-lg transition active:scale-95 cursor-pointer text-sm"
          >
            <Mic className="w-4 h-4 text-white animate-pulse" />
            <span>Tap to Speak</span>
          </button>
        )}
      </div>
    </div>
  );
};

