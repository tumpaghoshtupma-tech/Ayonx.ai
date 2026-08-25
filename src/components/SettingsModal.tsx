import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Brain,
  Globe,
  Volume2,
  ShieldCheck,
  Check,
  Key,
  Eye,
  EyeOff,
  Sliders,
  SlidersHorizontal,
  Type,
  VolumeX,
  Download,
  Trash2,
  Zap,
  Layers,
  Palette,
  MessageSquareCode,
} from 'lucide-react';
import { AppSettings, ResponseTone, ReasoningDepth, FontSizePreference, Conversation } from '../types';
import { AyonxLogo } from './AyonxLogo';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
  conversations?: Conversation[];
  onClearAllConversations?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  conversations = [],
  onClearAllConversations,
}) => {
  const [activeTab, setActiveTab] = useState<'model' | 'voice' | 'display' | 'security'>('model');

  const [model, setModel] = useState(settings.model);
  const [responseTone, setResponseTone] = useState<ResponseTone>(settings.responseTone || 'balanced');
  const [reasoningDepth, setReasoningDepth] = useState<ReasoningDepth>(settings.reasoningDepth || 'auto');
  const [temperature, setTemperature] = useState<number>(settings.temperature ?? 0.7);
  const [enableThinking, setEnableThinking] = useState(settings.enableThinking ?? true);
  const [enableSearch, setEnableSearch] = useState(settings.enableSearch ?? false);

  const [voiceName, setVoiceName] = useState(settings.voiceName || 'Kore');
  const [speechRate, setSpeechRate] = useState<number>(settings.speechRate || 1.0);
  const [soundEffects, setSoundEffects] = useState<boolean>(settings.soundEffects ?? true);

  const [fontSize, setFontSize] = useState<FontSizePreference>(settings.fontSize || 'normal');
  const [autoScroll, setAutoScroll] = useState<boolean>(settings.autoScroll ?? true);
  const [entryAnimation, setEntryAnimation] = useState<boolean>(settings.entryAnimation ?? true);

  const [systemPrompt, setSystemPrompt] = useState(settings.systemPrompt || '');
  const [customApiKey, setCustomApiKey] = useState(settings.customApiKey || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveSettings({
      model,
      enableThinking,
      enableSearch,
      systemPrompt,
      voiceName,
      speechRate,
      temperature,
      responseTone,
      reasoningDepth,
      fontSize,
      autoScroll,
      soundEffects,
      entryAnimation,
      customApiKey: customApiKey.trim(),
    });
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 400);
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(conversations, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `ayonx-chats-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div
      id="settings-modal"
      className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E5E5E5] rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200 text-[#0D0D0D] flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">
              🤖
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0D0D0D] tracking-tight">AI Preferences</h3>
              <p className="text-xs text-[#676767]">Configure model intelligence and chat behavior</p>
            </div>
          </div>
          <button
            id="close-settings-modal-btn"
            onClick={onClose}
            className="text-[#676767] hover:text-[#0D0D0D] p-1.5 hover:bg-[#F4F4F4] rounded-xl transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F4F4F4] border border-[#E5E5E5] rounded-2xl shrink-0">
          {[
            { id: 'model', label: 'Intelligence', icon: Sparkles },
            { id: 'voice', label: 'Voice & Audio', icon: Volume2 },
            { id: 'display', label: 'Interface', icon: Type },
            { id: 'security', label: 'Data & Key', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0D0D0D] shadow-xs border border-[#E5E5E5]'
                    : 'text-[#676767] hover:text-[#0D0D0D] hover:bg-[#EBEBEB]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="space-y-4 overflow-y-auto pr-1 flex-1 min-h-0">
          {/* TAB 1: MODEL & INTELLIGENCE */}
          {activeTab === 'model' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* Response Tone / Style */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Response Persona / Tone</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'balanced', label: 'Balanced', desc: 'Insightful & structured' },
                    { id: 'concise', label: 'Concise', desc: 'Direct, code-first answers' },
                    { id: 'creative', label: 'Creative', desc: 'Rich, vivid prose & ideas' },
                    { id: 'analytical', label: 'Analyst', desc: 'Step-by-step logic proofs' },
                  ].map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => setResponseTone(tone.id as ResponseTone)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        responseTone === tone.id
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold shadow-xs'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <div className="text-xs font-semibold">{tone.label}</div>
                      <div className="text-[11px] text-zinc-500">{tone.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Temperature Slider */}
              <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Creativity (Temperature)</span>
                  </span>
                  <span className="font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md text-[11px]">
                    {temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-zinc-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-medium">
                  <span>0.0 Precise & Deterministic</span>
                  <span>0.7 Balanced</span>
                  <span>1.5 Highly Inventive</span>
                </div>
              </div>

              {/* Thinking Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Brain className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-zinc-900 block">Transparent Thinking</span>
                    <span className="text-[11px] text-zinc-500">Show AI reasoning chain and timing badges</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  id="enable-thinking"
                  checked={enableThinking}
                  onChange={(e) => setEnableThinking(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
              </div>

              {/* Search Grounding Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-blue-600 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-zinc-900 block">Google Search Grounding</span>
                    <span className="text-[11px] text-zinc-500">Attach real-time web facts & source citations</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  id="enable-search"
                  checked={enableSearch}
                  onChange={(e) => setEnableSearch(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 2: VOICE & AUDIO */}
          {activeTab === 'voice' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* Speaker Voice */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Voice Character / Timbre</span>
                </label>
                <select
                  id="voice-select"
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-emerald-500 transition cursor-pointer shadow-xs font-medium"
                >
                  <option value="Kore">Kore (Warm, Balanced & Natural)</option>
                  <option value="Puck">Puck (Expressive, Animated & Bright)</option>
                  <option value="Fenrir">Fenrir (Deep, Authoritative & Steady)</option>
                  <option value="Zephyr">Zephyr (Smooth, Relaxed & Modern)</option>
                  <option value="Charon">Charon (Calm, Minimal & Thoughtful)</option>
                  <option value="Aoede">Aoede (Melodic & Gentle)</option>
                </select>
              </div>

              {/* Speech Rate Slider */}
              <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800">Playback Speed Rate</span>
                  <span className="font-mono font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md text-[11px]">
                    {speechRate}x
                  </span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.25"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer h-1.5 bg-zinc-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-medium">
                  <span>0.75x Slow</span>
                  <span>1.0x Normal</span>
                  <span>1.5x Fast</span>
                </div>
              </div>

              {/* Sound Effects Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-zinc-900 block">Interactive Audio Feedback</span>
                    <span className="text-[11px] text-zinc-500">Audio chime on voice actions & completions</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 3: DISPLAY & INTERFACE */}
          {activeTab === 'display' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* Font Size Preferences */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-zinc-700" />
                  <span>Reading Font Size</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'small', label: 'Compact', desc: '13px text' },
                    { id: 'normal', label: 'Standard', desc: '15px text' },
                    { id: 'large', label: 'Comfort', desc: '17px text' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFontSize(item.id as FontSizePreference)}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        fontSize === item.id
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-xs'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[10px] text-zinc-500">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Scroll Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-zinc-900 block">Smooth Auto-Scroll</span>
                    <span className="text-[11px] text-zinc-500">Keep viewport focused on active token streams</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
              </div>

              {/* Entry Startup Animation Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-cyan-600 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-zinc-900 block">Entry Startup Video</span>
                    <span className="text-[11px] text-zinc-500">Play fixed JARVIS intro video on app launch</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={entryAnimation}
                  onChange={(e) => setEntryAnimation(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
              </div>

              {/* Custom Persona / Instructions */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1.5 flex items-center gap-1.5">
                  <MessageSquareCode className="w-3.5 h-3.5 text-zinc-700" />
                  <span>Custom System Persona (Optional)</span>
                </label>
                <textarea
                  id="system-prompt-input"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="e.g. Always respond with concise code and clear explanations. Prioritize TypeScript best practices..."
                  rows={3}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-2xl px-3.5 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 transition resize-none shadow-xs leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* TAB 4: SECURITY & DATA */}
          {activeTab === 'security' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* API Key Box */}
              <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-2xl space-y-2">
                <label className="block text-xs font-semibold text-zinc-800 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-600" />
                    <span>Gemini API Key</span>
                  </span>
                  <span className="text-[11px] text-zinc-500 font-normal">Optional Override</span>
                </label>
                <div className="relative">
                  <input
                    id="custom-api-key-input"
                    type={showApiKey ? 'text' : 'password'}
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    placeholder="AIzaSy... or AQ.Ab8..."
                    className="w-full bg-white border border-zinc-300 rounded-xl pl-3 pr-10 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 font-mono transition shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 p-1 transition cursor-pointer"
                    title={showApiKey ? 'Hide key' : 'Show key'}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-zinc-500 leading-tight">
                  Applied directly for streaming calls and stored only in your local browser sandbox.
                </p>
              </div>

              {/* Export Chat History */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-zinc-900 block">Export History</span>
                    <span className="text-[11px] text-zinc-500">Download conversations as a JSON archive</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleExportData}
                  className="px-3 py-1.5 bg-white hover:bg-zinc-100 border border-zinc-200 text-xs font-semibold text-zinc-800 rounded-xl shadow-xs transition cursor-pointer"
                >
                  Export JSON
                </button>
              </div>

              {/* Clear History */}
              <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Trash2 className="w-4 h-4 text-red-600 shrink-0" />
                    <div>
                      <span className="text-xs font-semibold text-red-900 block">Clear All Chats</span>
                      <span className="text-[11px] text-red-600">Erase all active saved conversation threads</span>
                    </div>
                  </div>
                  {!showClearConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowClearConfirm(true)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-xs font-semibold text-white rounded-xl shadow-xs transition cursor-pointer"
                    >
                      Clear All
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowClearConfirm(false)}
                        className="px-2.5 py-1 text-xs text-zinc-600 hover:text-zinc-900 font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearAllConversations?.();
                          setShowClearConfirm(false);
                          onClose();
                        }}
                        className="px-3 py-1 bg-red-700 hover:bg-red-800 text-xs font-semibold text-white rounded-xl shadow-xs transition cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2 shrink-0 border-t border-zinc-100 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 text-xs font-semibold transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="save-settings-btn"
            onClick={handleSave}
            className="flex-2 flex items-center justify-center gap-2 bg-black hover:bg-zinc-800 text-white font-semibold py-2.5 rounded-2xl text-xs sm:text-sm transition cursor-pointer shadow-xs"
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Saved & Applied!</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
