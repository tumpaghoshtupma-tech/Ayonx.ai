import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Brain, Loader2 } from 'lucide-react';
import { AyonxLogo } from './AyonxLogo';

interface ThinkingIndicatorProps {
  model?: string;
  modelName?: string;
  isSearching?: boolean;
  startTime?: number;
}

export const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({
  model,
  modelName = 'Ayonx',
  isSearching = false,
  startTime,
}) => {
  const effectiveModelName = model || modelName || 'Ayonx';
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = startTime || Date.now();
    const interval = setInterval(() => {
      setElapsed(Number(((Date.now() - start) / 1000).toFixed(1)));
    }, 100);

    return () => clearInterval(interval);
  }, [startTime]);

  // Rotate thought statuses smoothly
  const [statusIndex, setStatusIndex] = useState(0);
  const statuses = isSearching
    ? [
        'Searching Google web sources...',
        'Synthesizing live results...',
        'Formulating comprehensive answer...',
      ]
    : [
        'Thinking...',
        'Analyzing query context...',
        'Synthesizing response...',
      ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statuses.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [statuses.length]);

  return (
    <div
      id="ai-thinking-indicator"
      className="flex items-start gap-3 max-w-[95%] md:max-w-[85%] w-full select-none my-2 animate-slide-up-fade"
    >
      {/* Bot Avatar Icon */}
      <div className="w-7 h-7 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center shrink-0 mt-0.5 text-xs text-[#0D0D0D]">
        🤖
      </div>

      {/* Subtle Thinking Card */}
      <div className="flex flex-col gap-1.5 min-w-0">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F4] border border-[#E5E5E5] text-xs text-[#0D0D0D]">
          {/* Animated 3-dot wave */}
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D0D0D] animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D0D0D] animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D0D0D] animate-bounce [animation-delay:300ms]" />
          </div>

          <span className="font-medium text-[#0D0D0D] transition-all duration-300 text-xs">
            {statuses[statusIndex]}
          </span>

          <span className="text-[11px] font-mono text-[#8E8E8E] pl-1 border-l border-[#E5E5E5]">
            {elapsed.toFixed(1)}s
          </span>
        </div>
      </div>
    </div>
  );
};
