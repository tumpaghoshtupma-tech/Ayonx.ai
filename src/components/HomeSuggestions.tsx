import React from 'react';
import { motion } from 'motion/react';
import { Image as ImageIcon, Code2, Compass, BookOpen, Sparkles, MessageSquarePlus } from 'lucide-react';
import { AyonxLogo } from './AyonxLogo';

interface HomeSuggestionsProps {
  onFillPrompt: (prompt: string, autoSubmit?: boolean) => void;
  onOpenImageModal: () => void;
}

export const HomeSuggestions: React.FC<HomeSuggestionsProps> = ({
  onFillPrompt,
  onOpenImageModal,
}) => {
  return (
    <div className="flex flex-col gap-6">
      {/* Feature Cards Grid */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { title: 'Create Image', desc: 'Generate stunning images, art, 3D & more', icon: ImageIcon, bg: '#EEE8FF', color: '#7357FF', action: onOpenImageModal },
          { title: 'Write Code', desc: 'Write, debug & optimize any code easily', icon: Code2, bg: '#E8F3FF', color: '#3489FF', action: () => onFillPrompt('Write a high-performance TypeScript full-stack handler with strict typing and unit tests') },
          { title: 'Deep Reasoning', desc: 'Solve complex problems step-by-step', icon: Compass, bg: '#E7FFF3', color: '#29C982', action: () => onFillPrompt('Explain the concept of quantum computing, qubit superposition and real-world encryption implications') },
          { title: 'বাংলা জ্ঞান', desc: 'বাংলা সাহিত্য, বিজ্ঞান ও অনুবাদ', icon: BookOpen, bg: '#FFF0E8', color: '#FF754C', action: () => onFillPrompt('বাংলায় আধুনিক কৃত্রিম বুদ্ধিমত্তা এবং এর ভবিষ্যৎ সম্পর্কে একটি তথ্যবহুল আলোচনা লিখুন') },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <button key={i} onClick={card.action} className="h-[270px] bg-white rounded-[24px] border border-[#ECECF4] p-[22px] text-left hover:shadow-[0_16px_40px_rgba(50,40,120,0.10)] transition duration-200">
                <div className="w-[58px] h-[58px] rounded-[17px] flex items-center justify-center mb-4" style={{ backgroundColor: card.bg, color: card.color }}>
                    <Icon className="w-7 h-7" />
                </div>
                <h3 className="font-semibold text-[#11142A] text-lg">{card.title}</h3>
                <p className="text-[#68708A] text-sm mt-1">{card.desc}</p>
                <div className="mt-auto w-[42px] h-[42px] rounded-full bg-[#EEE9FF] flex items-center justify-center text-[#7357FF]">→</div>
            </button>
          );
        })}
      </div>

      {/* Quick Prompts Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-semibold text-[#11142A] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#7357FF]" /> Try something amazing
            </h2>
            <span className="text-sm text-[#68708A] cursor-pointer">See all →</span>
        </div>
        <div className="grid grid-cols-3 gap-4">
            {[
                "জীবনের উদ্দেশ্য কী?",
                "React দিয়ে একটি todo app বানিয়ে দাও",
                "রবীন্দ্রনাথের জীবনী লেখো",
                "A futuristic city in sunset",
                "d/dx (sin x) = ? ব্যাখ্যা করো",
                "ছোট ব্যবসার আইডিয়া দাও"
            ].map((prompt, i) => (
                <button key={i} onClick={() => onFillPrompt(prompt)} className="h-[64px] bg-white border border-[#ECECF4] rounded-[18px] px-[18px] flex items-center gap-3 text-[#11142A] text-sm font-medium hover:border-[#D7CCFF] hover:bg-[#FBF9FF] transition">
                    <MessageSquarePlus className="w-4 h-4 text-[#7357FF]" />
                    {prompt}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};




