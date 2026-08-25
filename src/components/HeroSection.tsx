import React from 'react';
import { motion } from 'motion/react';

export const HeroSection: React.FC = () => {
  return (
    <div className="relative w-full h-[360px] mt-6 rounded-[30px] bg-gradient-to-br from-[#F0F5FF] via-[#F5EDFF] to-[#FFF1FA] border border-white/90 overflow-hidden shadow-sm">
      {/* Abstract Shapes */}
      <div className="absolute inset-0 opacity-50">
        <div className="absolute top-10 right-10 w-32 h-32 bg-purple-200 rounded-full blur-[64px]" />
        <div className="absolute bottom-10 left-10 w-40 h-40 bg-blue-200 rounded-full blur-[80px]" />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Orb */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
          className="w-40 h-40 rounded-full bg-gradient-to-br from-[#343B61] via-[#11142A] to-[#080A16] shadow-2xl flex items-center justify-center relative border border-white/10"
        >
          <div className="text-white text-5xl">✨</div>
          <div className="absolute -inset-2 rounded-full border border-purple-500/30 animate-spin-slow" />
        </motion.div>

        {/* Text */}
        <div className="text-center mt-6">
          <h1 className="text-5xl font-bold tracking-tighter text-[#11142A]">
            Hi, I'm <span className="text-[#7357FF]">Ayonx</span> 👋
          </h1>
          <p className="text-lg text-[#68708A] mt-3">
            Your AI companion for everything you imagine.
          </p>
        </div>

        {/* Badges */}
        <div className="flex gap-2 mt-6">
          {['Smart', 'Fast', 'Reliable', 'Always Here'].map((text) => (
            <div key={text} className="h-[38px] px-4 rounded-full bg-white/70 border border-white/90 flex items-center gap-1.5 text-sm text-[#11142A]">
              <span>✓</span>
              {text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
