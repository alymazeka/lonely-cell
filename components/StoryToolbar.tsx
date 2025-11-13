import React, { useState, useEffect } from 'react';
import type { Font } from '../types';
import { FONTS } from '../constants';
import { exportAsTxt, exportAsDoc, triggerPdfPrint, exportAsJpeg } from '../services/exportService';
import { CopyIcon } from './icons/CopyIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { FontIcon } from './icons/FontIcon';
import { MagicWandIcon } from './icons/MagicWandIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { TranslateIcon } from './icons/TranslateIcon';
import { ShareIcon } from './icons/ShareIcon';
import { FontSizeIncreaseIcon } from './icons/FontSizeIncreaseIcon';
import { FontSizeDecreaseIcon } from './icons/FontSizeDecreaseIcon';

interface StoryToolbarProps {
    generatedStory: string;
    generatedTitle: string;
    isLoading: boolean;
    storyFont: Font;
    onFontChange: (font: Font) => void;
    fontSize: number;
    onFontSizeChange: (size: number) => void;
    isThematicFontsEnabled: boolean;
    onToggleThematicFonts: () => void;
    onToggleInspirationHub: () => void;
    onTranslate: (lang: 'en' | 'ja' | 'ar') => void;
    currentLang: 'ar' | 'en' | 'ja';
    onShareStory: () => void;
}

export const StoryToolbar: React.FC<StoryToolbarProps> = ({
    generatedStory,
    generatedTitle,
    isLoading,
    storyFont,
    onFontChange,
    fontSize,
    onFontSizeChange,
    isThematicFontsEnabled,
    onToggleThematicFonts,
    onToggleInspirationHub,
    onTranslate,
    currentLang,
    onShareStory,
}) => {
    const [copySuccess, setCopySuccess] = useState(false);
    const [hoveredFont, setHoveredFont] = useState<Font | null>(null);

    useEffect(() => {
        if (copySuccess) {
            const timer = setTimeout(() => setCopySuccess(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [copySuccess]);

    const handleCopy = () => {
        const textToCopy = `${generatedTitle}\n\n${generatedStory}`;
        if (textToCopy) {
            navigator.clipboard.writeText(textToCopy);
            setCopySuccess(true);
        }
    };

    const handleExport = (format: 'txt' | 'doc' | 'jpeg' | 'pdf') => {
        const title = window.prompt("أدخل عنوان الملف للتصدير:", generatedTitle || "مخطوطة-سحرية");
        const contentToExport = `${generatedTitle}\n\n${generatedStory}`;

        if (title) {
            switch (format) {
                case 'txt':
                    exportAsTxt(contentToExport, title);
                    break;
                case 'doc':
                    exportAsDoc(contentToExport, title);
                    break;
                case 'jpeg':
                    exportAsJpeg(contentToExport, title, storyFont.family);
                    break;
                case 'pdf':
                    const originalDocTitle = document.title;
                    document.title = title;
                    triggerPdfPrint();
                    document.title = originalDocTitle;
                    break;
            }
        }
    };

    const handleIncrease = () => onFontSizeChange(Math.min(40, fontSize + 1));
    const handleDecrease = () => onFontSizeChange(Math.max(12, fontSize - 1));

    const buttonClass = "bg-[var(--color-accent-soft-hover)] hover:bg-[var(--color-accent-soft)] themed-text-primary font-bold py-2 px-3 rounded-lg text-sm flex items-center gap-2 transition-colors border themed-border";
    const previewText = (generatedStory.substring(0, 150) || "مرحباً بك أيها الكاتب. هنا، الكلمات لها قوة الأساطير، والحبر ينسج عوالم من الخيال.") + (generatedStory.length > 150 ? "..." : "");

    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={onToggleInspirationHub}
                className={buttonClass}
                title="افتح مركز الإلهام"
            >
                <LightbulbIcon className="w-4 h-4" />
            </button>
            
            <div className="relative inline-block text-left group">
                <button type="button" className={buttonClass}>
                    <FontIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">الخط</span>
                </button>
                <div 
                    className="origin-top-left absolute left-0 mt-2 w-56 rounded-md themed-shadow-lg bg-[var(--color-bg-parchment)] ring-1 ring-black/5 focus:outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20" role="menu"
                    onMouseLeave={() => setHoveredFont(null)}
                >
                    <div className="py-1" role="none">
                        {FONTS.map(font => (
                            <button
                                key={font.name}
                                onClick={() => onFontChange(font)}
                                onMouseEnter={() => setHoveredFont(font)}
                                className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
                                style={{ fontFamily: font.family }}
                                role="menuitem"
                            >
                                {font.name}
                            </button>
                        ))}
                    </div>
                </div>

                {hoveredFont && (
                    <div 
                        className="absolute right-full mr-2 top-0 w-64 p-4 bg-[var(--color-bg-parchment)] rounded-md themed-shadow-lg themed-border border-2 z-10 transition-opacity duration-200 pointer-events-none"
                        style={{ fontFamily: hoveredFont.family }}
                    >
                        <h4 className="font-bold text-sm themed-text-secondary mb-2" style={{ fontFamily: 'Amiri, serif' }}>
                            معاينة: {hoveredFont.name}
                        </h4>
                        <p className="themed-text-primary text-sm leading-relaxed break-words">
                            {previewText}
                        </p>
                    </div>
                )}
            </div>
            
            <div className="flex items-center gap-0 bg-[var(--color-accent-soft-hover)] rounded-lg border themed-border">
                <button onClick={handleIncrease} className="p-2 h-full rounded-r-md hover:bg-[var(--color-accent-soft)] transition-colors" title="تكبير الخط">
                    <FontSizeIncreaseIcon className="w-4 h-4" />
                </button>
                <span className="font-bold text-sm px-2 w-12 text-center themed-text-primary">{fontSize}px</span>
                <button onClick={handleDecrease} className="p-2 h-full rounded-l-md hover:bg-[var(--color-accent-soft)] transition-colors" title="تصغير الخط">
                    <FontSizeDecreaseIcon className="w-4 h-4" />
                </button>
            </div>

            <button
                type="button"
                onClick={onToggleThematicFonts}
                className={`${buttonClass} ${isThematicFontsEnabled ? 'bg-[var(--color-accent-soft)]' : ''}`}
                title={isThematicFontsEnabled ? 'تعطيل الخطوط التلقائية' : 'تفعيل الخطوط التلقائية'}
            >
                <MagicWandIcon className="w-4 h-4" />
            </button>

            {generatedStory && !isLoading && (
                <>
                    <button onClick={onShareStory} className={buttonClass} title="نشر أو مشاركة القصة">
                        <ShareIcon className="w-4 h-4" />
                    </button>
                    <div className="relative inline-block text-left group">
                        <button type="button" className={buttonClass}>
                            <TranslateIcon className="w-4 h-4" />
                            <span className="hidden md:inline">ترجمة</span>
                        </button>
                        <div className="origin-top-left absolute left-0 mt-2 w-48 rounded-md themed-shadow-lg bg-[var(--color-bg-parchment)] ring-1 ring-black/5 focus:outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20" role="menu">
                            <div className="py-1" role="none">
                                <button onClick={() => onTranslate('en')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">English</button>
                                <button onClick={() => onTranslate('ja')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">日本語</button>
                                {currentLang !== 'ar' && (
                                    <>
                                        <div className="h-px bg-[var(--color-border)] my-1"></div>
                                        <button onClick={() => onTranslate('ar')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">العودة للأصل (العربية)</button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="relative inline-block text-left group">
                        <button type="button" className={buttonClass}>
                            <DownloadIcon className="w-4 h-4" />
                            <span className="hidden md:inline">تصدير</span>
                        </button>
                        <div className="origin-top-left absolute left-0 mt-2 w-48 rounded-md themed-shadow-lg bg-[var(--color-bg-parchment)] ring-1 ring-black/5 focus:outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-20" role="menu">
                            <div className="py-1" role="none">
                                <button onClick={() => handleExport('txt')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">ملف نصي (.txt)</button>
                                <button onClick={() => handleExport('doc')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">مستند Word (.doc)</button>
                                <button onClick={() => handleExport('pdf')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">مستند PDF</button>
                                <button onClick={() => handleExport('jpeg')} className="themed-text-primary block w-full text-right px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">صورة (.jpeg)</button>
                            </div>
                        </div>
                    </div>
                    
                    <button
                        onClick={handleCopy}
                        className={`${buttonClass} min-w-[80px]`}
                        aria-label={copySuccess ? 'تم نسخ النص' : 'نسخ النص'}
                    >
                        <CopyIcon className="w-4 h-4" />
                        <span className="hidden md:inline">{copySuccess ? 'تم النسخ!' : 'نسخ'}</span>
                    </button>
                </>
            )}
        </div>
    );
};