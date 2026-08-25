import React from 'react';

interface AyonxLogoProps {
  size?: number | string;
  className?: string;
  variant?: 'mark' | 'full';
  animated?: boolean;
}

export const AyonxLogo: React.FC<AyonxLogoProps> = ({
  size = 28,
  className = '',
  variant = 'mark',
  animated = false,
}) => {
  const pixelSize = typeof size === 'number' ? `${size}px` : size;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Modern Geometric AI Emblem */}
      <div
        style={{ width: pixelSize, height: pixelSize }}
        className="relative flex items-center justify-center shrink-0"
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`w-full h-full drop-shadow-xs transition-transform duration-300 ${
            animated ? 'animate-spin [animation-duration:8s]' : ''
          }`}
        >
          <defs>
            <linearGradient id="ayonx-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="ayonx-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id="ayonx-core-glow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          {/* Background rounded squircle */}
          <rect
            x="4"
            y="4"
            width="92"
            height="92"
            rx="26"
            fill="#0f172a"
            className="transition-colors"
          />

          {/* Outer Ring Dynamic Prisms */}
          {/* Top Petal */}
          <path
            d="M50 16 C53 30, 56 36, 70 38 C56 40, 53 46, 50 60 C47 46, 44 40, 30 38 C44 36, 47 30, 50 16 Z"
            fill="url(#ayonx-grad-1)"
            opacity="0.95"
          />
          {/* Bottom Interlocking Diamond */}
          <path
            d="M50 40 C53 54, 56 60, 70 62 C56 64, 53 70, 50 84 C47 70, 44 64, 30 62 C44 60, 47 54, 50 40 Z"
            fill="url(#ayonx-grad-2)"
            opacity="0.9"
          />

          {/* Central Nexus Core */}
          <circle cx="50" cy="50" r="7" fill="#ffffff" />
          <circle cx="50" cy="50" r="4" fill="url(#ayonx-core-glow)" />

          {/* Micro Geometric Orbit Accents */}
          <circle cx="28" cy="28" r="2.5" fill="#34d399" opacity="0.8" />
          <circle cx="72" cy="72" r="2.5" fill="#34d399" opacity="0.8" />
          <circle cx="72" cy="28" r="2" fill="#6ee7b7" opacity="0.6" />
          <circle cx="28" cy="72" r="2" fill="#6ee7b7" opacity="0.6" />
        </svg>
      </div>

      {/* Brand Text when variant is 'full' */}
      {variant === 'full' && (
        <div className="flex flex-col text-left">
          <span className="text-base font-bold tracking-tight text-zinc-900 leading-none flex items-center gap-1">
            Ayonx
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </span>
          <span className="text-[10px] font-medium text-zinc-400 tracking-wider uppercase mt-0.5">
            Intelligence
          </span>
        </div>
      )}
    </div>
  );
};
