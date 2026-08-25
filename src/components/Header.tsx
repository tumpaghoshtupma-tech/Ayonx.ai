import React from 'react';
import { Menu, Search, SquarePen, Settings, ChevronDown } from 'lucide-react';
import { AppSettings } from '../types';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  onNewChat: () => void;
  settings: AppSettings;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenSettings,
  onNewChat,
  settings,
}) => {
  const getModelLabel = () => {
    if (settings.model.includes('pro')) return 'Ayonx 3.7 Pro';
    if (settings.model.includes('lite')) return 'Ayonx 3.1 Lite';
    if (settings.model.includes('latest')) return 'Ayonx Fast';
    return 'Ayonx 3.7 Flash';
  };

  return (
    <header className="h-[52px] flex items-center justify-between px-3 bg-white border-b border-[#E5E5E5]">
      {/* Left: Hamburger + Model selector */}
      <div className="flex items-center gap-2">
        <button onClick={onToggleSidebar} className="p-1.5 rounded-lg hover:bg-[#F4F4F4] text-[#0D0D0D] transition cursor-pointer">
           <Menu className="w-5 h-5" />
        </button>
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-transparent hover:bg-[#F4F4F4] rounded-lg transition cursor-pointer"
        >
          <span className="font-semibold text-sm text-[#0D0D0D]">{getModelLabel()}</span>
          <ChevronDown className="w-4 h-4 text-[#676767]" />
        </button>
      </div>

      {/* Right: Icon Buttons */}
      <div className="flex items-center gap-1">
        {[Search, SquarePen, Settings].map((Icon, i) => (
          <button 
            key={i}
            onClick={i === 1 ? onNewChat : onOpenSettings}
            className="w-8 h-8 rounded-lg hover:bg-[#F4F4F4] flex items-center justify-center text-[#676767] hover:text-[#0D0D0D] transition cursor-pointer"
            title={i === 0 ? "Search" : i === 1 ? "New chat" : "Settings"}
          >
            <Icon className="w-4 h-4" />
          </button>
        ))}
      </div>
    </header>
  );
};




