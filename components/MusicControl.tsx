import React from 'react';
import { VolumeOnIcon } from './icons/VolumeOnIcon';
import { VolumeOffIcon } from './icons/VolumeOffIcon';

interface MusicControlProps {
    isPlaying: boolean;
    onToggle: () => void;
    volume: number;
    onVolumeChange: (volume: number) => void;
}

export const MusicControl: React.FC<MusicControlProps> = ({ isPlaying, onToggle, volume, onVolumeChange }) => {
    return (
        <div className="relative flex items-center group">
            <button 
                onClick={onToggle}
                className="p-2 rounded-full themed-text-secondary themed-accent-soft-bg-hover hover:themed-text-primary transition-colors focus:outline-none themed-ring-focus focus:ring-2 z-10"
                aria-label={isPlaying ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}
            >
                {isPlaying ? (
                    <VolumeOnIcon className="w-6 h-6" />
                ) : (
                    <VolumeOffIcon className="w-6 h-6" />
                )}
            </button>
             <div 
                className={`
                    absolute right-0 flex items-center transition-all duration-300 ease-in-out
                    opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:pr-12
                    ${isPlaying ? 'opacity-100 visible pr-12' : ''}
                `}
            >
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    className="w-24 h-2 bg-[var(--color-accent-soft)] rounded-lg appearance-none cursor-pointer"
                    style={{ accentColor: 'var(--color-accent)'}}
                    aria-label="التحكم في مستوى الصوت"
                />
            </div>
        </div>
    );
};
