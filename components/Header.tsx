import React, { useRef } from 'react';
import { BookIcon } from './icons/BookIcon';
import { UploadIcon } from './icons/UploadIcon';
import { PaletteIcon } from './icons/PaletteIcon';
import { SunIcon } from './icons/SunIcon';
import { MoonIcon } from './icons/MoonIcon';
import { ArchiveIcon } from './icons/ArchiveIcon';
import { WorldBookIcon } from './icons/WorldBookIcon';
import { ThematicMusicPlayer } from './ThematicMusicPlayer';
import type { MusicTrack } from '../types';

interface HeaderProps {
    isMusicPlaying: boolean;
    onToggleMusic: () => void;
    onThemeImageUpload: (file: File) => void;
    isThemeLoading: boolean;
    volume: number;
    onVolumeChange: (volume: number) => void;
    isDarkMode: boolean;
    onToggleTheme: () => void;
    onToggleDrawer: () => void;
    onToggleWorldBook: () => void;
    currentTrack: MusicTrack;
    onTrackChange: (track: MusicTrack) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  isMusicPlaying, 
  onToggleMusic, 
  onThemeImageUpload,
  isThemeLoading,
  volume, 
  onVolumeChange,
  isDarkMode,
  onToggleTheme,
  onToggleDrawer,
  onToggleWorldBook,
  currentTrack,
  onTrackChange,
}) => {
  const themeFileInputRef = useRef<HTMLInputElement>(null);
  
  const handleThemeImageClick = () => {
    themeFileInputRef.current?.click();
  };
  
  const handleThemeFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onThemeImageUpload(file);
    }
     event.target.value = '';
  };

  const buttonClass = "p-2 rounded-full themed-text-secondary themed-accent-soft-bg-hover hover:themed-text-primary transition-all duration-200 transform hover:scale-110 active:scale-100 focus:outline-none themed-ring-focus focus:ring-2";

  return (
    <header className="themed-bg-secondary backdrop-blur-sm themed-border border-b-2 sticky top-0 z-30 no-print">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <BookIcon className="w-8 h-8 themed-accent-text" />
            <h1 className="text-2xl font-bold magic-title">
            سجين الوحدة
            </h1>
        </div>
        <div className="flex items-center gap-2">
            <ThematicMusicPlayer
              isPlaying={isMusicPlaying}
              onToggle={onToggleMusic}
              volume={volume}
              onVolumeChange={onVolumeChange}
              currentTrack={currentTrack}
              onTrackChange={onTrackChange}
            />
            
            <div className="h-6 w-px bg-[var(--color-border)] mx-2"></div>

             <button
                onClick={onToggleDrawer}
                className={buttonClass}
                aria-label="فتح الأرشيف"
                title="الأرشيف"
            >
                <ArchiveIcon className="w-6 h-6" />
            </button>
            <button
                onClick={onToggleWorldBook}
                className={buttonClass}
                aria-label="فتح سِجِل العوالم"
                title="سِجِل العوالم"
            >
                <WorldBookIcon className="w-6 h-6" />
            </button>
            
            <div className="h-6 w-px bg-[var(--color-border)] mx-2"></div>

            <button
                onClick={onToggleTheme}
                className={buttonClass}
                aria-label={isDarkMode ? 'التحويل إلى الوضع المضيء' : 'التحويل إلى الوضع المظلم'}
                title={isDarkMode ? 'الوضع المضيء' : 'الوضع المظلم'}
            >
                {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
            </button>
            <input
                type="file"
                ref={themeFileInputRef}
                onChange={handleThemeFileChange}
                accept="image/*"
                className="hidden"
            />
            <button 
                onClick={handleThemeImageClick}
                className={buttonClass}
                aria-label="تغيير الثيم من صورة"
                title="تغيير الثيم من صورة"
                disabled={isThemeLoading}
            >
              {isThemeLoading ? (
                 <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8
 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
              ) : (
                <PaletteIcon className="w-6 h-6" />
              )}
            </button>

        </div>
      </div>
    </header>
  );
};