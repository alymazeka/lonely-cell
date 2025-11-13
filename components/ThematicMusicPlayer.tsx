import React, { useRef } from 'react';
import { VolumeOnIcon } from './icons/VolumeOnIcon';
import { VolumeOffIcon } from './icons/VolumeOffIcon';
import { MusicIcon } from './icons/MusicIcon';
import type { MusicTrack } from '../types';
import { THEMATIC_MUSIC_TRACKS } from '../constants';
import { UploadMusicIcon } from './icons/UploadMusicIcon';

interface ThematicMusicPlayerProps {
    isPlaying: boolean;
    onToggle: () => void;
    volume: number;
    onVolumeChange: (volume: number) => void;
    currentTrack: MusicTrack;
    onTrackChange: (track: MusicTrack) => void;
}

export const ThematicMusicPlayer: React.FC<ThematicMusicPlayerProps> = ({ 
    isPlaying, 
    onToggle, 
    volume, 
    onVolumeChange,
    currentTrack,
    onTrackChange
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && (file.type === "audio/mpeg" || file.type === "audio/mp3")) {
            const url = URL.createObjectURL(file);
            onTrackChange({ name: file.name, url: url });
        } else if (file) {
            alert("يرجى اختيار ملف MP3.");
        }
        event.target.value = ''; // Reset input to allow re-uploading the same file
    };

    return (
        <div className="relative flex items-center group bg-[var(--color-bg-parchment)]/50 rounded-full themed-border border px-2">
            <button 
                onClick={onToggle}
                className="p-2 rounded-full themed-text-secondary themed-accent-soft-bg-hover hover:themed-text-primary transition-colors focus:outline-none themed-ring-focus focus:ring-2 z-10"
                aria-label={isPlaying ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}
            >
                {isPlaying ? (
                    <VolumeOnIcon className="w-5 h-5" />
                ) : (
                    <VolumeOffIcon className="w-5 h-5" />
                )}
            </button>
            
            <div className="w-20 mx-2">
                 <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[var(--color-accent-soft)] rounded-lg appearance-none cursor-pointer"
                    style={{ accentColor: 'var(--color-accent)'}}
                    aria-label="التحكم في مستوى الصوت"
                />
            </div>
            
            <div className="relative inline-block text-left">
                <div className="w-px h-5 bg-[var(--color-border)]"></div>
                <button type="button" className="flex items-center gap-2 p-2 rounded-full themed-text-secondary themed-accent-soft-bg-hover hover:themed-text-primary transition-colors focus:outline-none themed-ring-focus focus:ring-2">
                    <MusicIcon className="w-5 h-5" />
                    <span className="text-xs font-bold w-24 text-right truncate">{currentTrack.name}</span>
                </button>
                <div 
                    className="origin-top-right absolute right-0 mt-2 w-48 rounded-md themed-shadow-lg bg-[var(--color-bg-parchment)] ring-1 ring-black/5 focus:outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20"
                >
                    <div className="py-1">
                        {THEMATIC_MUSIC_TRACKS.map(track => (
                            <button
                                key={track.name}
                                onClick={() => onTrackChange(track)}
                                className={`themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)] ${currentTrack.name === track.name ? 'themed-accent-soft' : ''}`}
                            >
                                {track.name}
                            </button>
                        ))}
                         <div className="h-px bg-[var(--color-border)] my-1"></div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="audio/mpeg,audio/mp3"
                            className="hidden"
                        />
                        <button
                            onClick={handleUploadClick}
                            className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
                        >
                            استيراد مقطوعة...
                        </button>
                    </div>
                </div>
            </div>

        </div>
    );
};

const MusicIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 18V5l12-2v13"></path>
    <circle cx="6" cy="18" r="3"></circle>
    <circle cx="18" cy="16" r="3"></circle>
  </svg>
);