import React from 'react';
import {
   Settings,
   Image as ImageIcon,
   Sparkles,
   SquarePen,
   Trash2,
   MessageSquare,
   X,
   Compass,
   Code2,
   Home,
   Clock,
   Library,
   Star
 } from 'lucide-react';
import { Conversation } from '../types';
import { AyonxLogo } from './AyonxLogo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  onNewChat: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string, e: React.MouseEvent) => void;
  onFillPrompt: (prompt: string) => void;
  onOpenImageModal: () => void;
  isDesktop?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  onOpenSettings,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
}) => {
  const navItems = [
    { name: 'Home', icon: Home },
    { name: 'Chats', icon: MessageSquare },
    { name: 'History', icon: Clock },
    { name: 'Explore', icon: Compass },
    { name: 'Tools', icon: Library },
    { name: 'Favorites', icon: Star },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          id="sidebar-overlay"
          onClick={onClose}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300"
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar"
        className={`fixed md:static top-0 left-0 bottom-0 w-[240px] bg-[#F9F9F9] border-r border-[#E5E5E5] flex flex-col p-3 shrink-0 z-50 transition-transform duration-300 ease-out h-full overflow-hidden select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header & Close on mobile */}
        <div className="flex items-center justify-between h-[40px] px-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#000000] text-white flex items-center justify-center text-xs font-bold">
              🤖
            </div>
            <span className="text-sm font-semibold text-[#0D0D0D]">Ayonx AI</span>
          </div>
          <button onClick={onClose} className="md:hidden p-1 rounded-lg text-[#676767] hover:text-[#0D0D0D]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat Button */}
        <button
          onClick={() => {
            onNewChat();
            if (isOpen) onClose();
          }}
          className="mt-2 flex items-center justify-between w-full h-[36px] bg-white text-[#0D0D0D] rounded-lg px-3 font-medium hover:bg-[#EBEBEB] border border-[#E5E5E5] transition cursor-pointer text-xs"
        >
          <span className="flex items-center gap-2">
            <SquarePen className="w-3.5 h-3.5 text-[#676767]" />
            <span>New chat</span>
          </span>
        </button>

        {/* Conversations List */}
        <div className="mt-3 flex-1 overflow-y-auto space-y-0.5 pr-0.5">
          <div className="text-[11px] font-semibold text-[#8E8E8E] px-2 py-1 uppercase tracking-wider">
            Recent
          </div>
          {conversations.length === 0 ? (
            <div className="text-xs text-[#8E8E8E] px-2 py-2 italic">No past chats</div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`group relative flex items-center rounded-lg text-xs transition ${
                  conv.id === activeConversationId
                    ? 'bg-[#EBEBEB] text-[#0D0D0D] font-medium'
                    : 'text-[#676767] hover:bg-[#F0F0F0] hover:text-[#0D0D0D]'
                }`}
              >
                <button
                  onClick={() => {
                    onSelectConversation(conv.id);
                    if (isOpen) onClose();
                  }}
                  className="flex-1 flex items-center gap-2 px-2.5 py-2 min-w-0 text-left cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0 text-[#676767]" />
                  <span className="truncate">{conv.title}</span>
                </button>
                <button
                  onClick={(e) => onDeleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 mr-1 hover:text-red-600 transition cursor-pointer"
                  title="Delete chat"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Sidebar Lower Area */}
        <div className="mt-auto pt-2 border-t border-[#E5E5E5]">
          <button
            onClick={() => {
              onOpenSettings();
              if (isOpen) onClose();
            }}
            className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-[#EBEBEB] transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#000000] text-white flex items-center justify-center text-[10px] font-bold">
                AY
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-medium text-[#0D0D0D]">User Account</span>
                <span className="text-[10px] text-[#676767]">Free Plan</span>
              </div>
            </div>
            <Settings className="w-3.5 h-3.5 text-[#676767]" />
          </button>
        </div>
      </aside>
    </>
  );
};


