import React, { useState } from 'react';
import { X, Image as ImageIcon, Sparkles, Wand2 } from 'lucide-react';

interface ImageGenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string, aspectRatio: string) => void;
}

const PRESET_IMAGE_PROMPTS = [
  'Futuristic architectural villa hanging over ocean cliffs at golden hour, hyperrealistic photography',
  'Cyberpunk nighttime cityscape in rainfall with reflective puddles and neon signage, 8k render',
  '3D adorable Pixar style robot character discovering a glowing bioluminescent plant in a forest',
  'Minimalist isometric workspace setup with mechanical keyboard, espresso cup, and warm desk lamp',
];

export const ImageGenModal: React.FC<ImageGenModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
}) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), aspectRatio);
    onClose();
  };

  return (
    <div
      id="image-gen-modal"
      className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150 text-zinc-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#10a37f] flex items-center justify-center text-white shadow-xs">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900">Create Visual</h3>
              <p className="text-xs text-zinc-500">Generate high-fidelity AI imagery</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-800 p-1.5 hover:bg-zinc-100 rounded-lg transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Image Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the visual you'd like Ayonx to generate..."
              rows={3}
              className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 transition resize-none shadow-xs"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Aspect Ratio</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Square (1:1)', val: '1:1' },
                { label: 'Landscape (16:9)', val: '16:9' },
                { label: 'Portrait (9:16)', val: '9:16' },
              ].map((ar) => (
                <button
                  key={ar.val}
                  type="button"
                  onClick={() => setAspectRatio(ar.val)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    aspectRatio === ar.val
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 font-semibold shadow-xs'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick inspiration presets */}
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              <span>Prompt Inspiration</span>
            </label>
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
              {PRESET_IMAGE_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(p)}
                  className="w-full text-left text-[11px] text-zinc-600 hover:text-zinc-950 bg-zinc-50 hover:bg-zinc-100 p-2 rounded-lg border border-zinc-200 truncate block transition cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 text-sm font-medium transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="flex-1 flex items-center justify-center gap-2 bg-black hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-xl transition shadow-xs cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              <span>Generate Visual</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
