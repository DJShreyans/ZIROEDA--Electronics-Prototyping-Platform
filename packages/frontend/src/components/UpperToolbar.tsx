import React from 'react';
import {
  Code,
  Monitor,
  ClipboardList,
  Loader2,
  History,
  Share2,
  User as UserIcon,
  Lightbulb,
  Cpu,
  Box,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { ZiroedaLogo } from './ZiroedaLogo';
import { User } from 'firebase/auth';

type DesignMode = 'logic' | 'circuit' | '3d' | 'fabricate';

interface UpperToolbarProps {
  onHistoryClick: () => void;
  onShare?: () => void;
  isReadOnly?: boolean;
  onLogoClick: () => void;
  projectName: string;
  onProjectNameChange: (name: string) => void;
  user: User | null;
  saveStatus?: 'saved' | 'saving' | 'unsaved' | 'error';
  lastSavedAt?: Date | null;
  activeMode?: DesignMode;
  onModeChange?: (mode: DesignMode) => void;
}

const UpperToolbar: React.FC<UpperToolbarProps> = ({
  onHistoryClick,
  onShare,
  isReadOnly = false,
  onLogoClick,
  projectName,
  onProjectNameChange,
  user,
  saveStatus,
  activeMode = 'circuit',
  onModeChange
}) => {

  const modes: { id: DesignMode; label: string; icon: React.ReactNode; description: string }[] = [
    { id: 'logic', label: 'Blueprint', icon: <Lightbulb className="w-3.5 h-3.5" />, description: 'Define your project' },
    { id: 'circuit', label: 'Circuit', icon: <Cpu className="w-3.5 h-3.5" />, description: 'Build & simulate' },
    { id: '3d', label: '3D', icon: <Box className="w-3.5 h-3.5" />, description: 'Design enclosure' },
    { id: 'fabricate', label: 'Fabricate', icon: <Wrench className="w-3.5 h-3.5" />, description: 'Get project files' },
  ];

  return (
    <div className="w-full h-12 bg-[#191A1A] border-b border-[#3B3B3B] z-40 flex items-center px-4 gap-4">

      {/* Left Section: Logo + Project Name + Save Status */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* ZiroEDA Logo */}
        <button
          onClick={onLogoClick}
          className="flex items-center gap-2 text-[#949494] hover:text-[#00A6FF] transition-colors group"
          title="Go to ZiroEDA Home"
        >
          <div className="relative">
            <ZiroedaLogo className="w-6 h-6" />
            <div className="absolute inset-0 bg-[#00A6FF]/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <span className="hidden sm:block text-sm font-semibold tracking-wide">ZiroEDA</span>
        </button>

        <div className="hidden sm:block w-px h-5 bg-[#3B3B3B]" />

        {/* Project Name */}
        <input
          type="text"
          value={projectName}
          onChange={(e) => onProjectNameChange(e.target.value)}
          disabled={isReadOnly}
          className={`bg-transparent text-sm font-medium text-[#E5E5E5] hover:text-white focus:text-white focus:outline-none transition-colors placeholder-[#676767] w-36 truncate ${isReadOnly ? 'cursor-not-allowed opacity-70' : ''}`}
          placeholder="Untitled Project"
        />

        {/* Save Status */}
        <div className="flex items-center gap-1.5">
          {saveStatus === 'saving' && <Loader2 className="w-3 h-3 text-[#00A6FF] animate-spin" />}
          {saveStatus === 'saved' && <span className="w-1.5 h-1.5 bg-[#22C55E] rounded-full" />}
          {saveStatus === 'error' && <span className="w-1.5 h-1.5 bg-[#EF4444] rounded-full" />}
          {saveStatus === 'unsaved' && <span className="w-1.5 h-1.5 bg-[#EAB308] rounded-full" />}
          <span className="hidden md:block text-xs text-[#676767] w-16">
            {saveStatus === 'saving' ? 'Saving...' :
              saveStatus === 'saved' ? 'Saved' :
                saveStatus === 'error' ? 'Error' : ''}
          </span>
        </div>
      </div>

      {/* Center Section: Mode Tabs */}
      <div className="flex-1 flex justify-center">
        <div className="flex bg-[#2D2D2D] rounded-xl p-1 border border-[#3B3B3B]">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => onModeChange?.(mode.id)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
                ${activeMode === mode.id
                  ? 'bg-[#00A6FF] text-white shadow-[0_0_15px_rgba(0,166,255,0.3)]'
                  : 'text-[#949494] hover:text-[#E5E5E5] hover:bg-[#3B3B3B]'
                }`}
              title={mode.description}
            >
              {mode.icon}
              <span className="hidden md:inline">{mode.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Right Section: Tool Buttons + Profile + BOM + Share */}
      <div className="flex items-center gap-1.5 flex-shrink-0">

        {/* Tool Buttons */}
        <div className="hidden sm:flex items-center gap-0.5 mr-1">
          <ToolButton icon={History} label="History" onClick={onHistoryClick} />
        </div>

        <div className="hidden sm:block w-px h-5 bg-[#3B3B3B]" />

        {/* User Profile */}
        <div className="flex-shrink-0">
          {user ? (
            user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "User"}
                className="w-7 h-7 rounded-full border border-[#3B3B3B] hover:border-[#00A6FF]/50 transition-colors cursor-pointer"
                title={user.displayName || user.email || "User"}
              />
            ) : (
              <div
                className="w-7 h-7 rounded-full bg-[#00A6FF]/10 border border-[#00A6FF]/30 flex items-center justify-center text-xs font-bold text-[#00A6FF] cursor-pointer hover:bg-[#00A6FF]/20 transition-colors"
                title={user.displayName || user.email || "User"}
              >
                {(user.displayName || user.email || "U").charAt(0).toUpperCase()}
              </div>
            )
          ) : (
            <div
              className="w-7 h-7 rounded-full bg-[#2D2D2D] border border-[#3B3B3B] flex items-center justify-center text-[#676767]"
              title="Not Signed In"
            >
              <UserIcon className="w-3.5 h-3.5" />
            </div>
          )}
        </div>


        {/* Share Button */}
        <button
          onClick={onShare}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#00A6FF] hover:bg-[#0085CC] text-white rounded-lg transition-colors shadow-[0_0_10px_rgba(0,166,255,0.2)]"
          title="Share Project"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Share</span>
        </button>

      </div>
    </div>
  );
};

// Tool button component
const ToolButton = ({
  icon: Icon,
  label,
  onClick
}: {
  icon: React.FC<{ className?: string }>;
  label: string;
  onClick: () => void
}) => (
  <button
    onClick={onClick}
    className="p-1.5 text-[#949494] hover:text-[#E5E5E5] hover:bg-[#2D2D2D] rounded-lg transition-colors"
    title={label}
  >
    <Icon className="w-4 h-4" />
  </button>
);

export default UpperToolbar;
