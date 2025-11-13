import React, { useCallback, useState, useRef, useEffect } from 'react';
import { useTypingEffect } from '../hooks/useTypingEffect';
import { StoryEvaluation } from './StoryEvaluation';
import { QuillIcon } from './icons/QuillIcon';
import { StoryToolbar } from './StoryToolbar';
import { AIRatingDisplay } from './AIRatingDisplay';
import { CommunityRating } from './CommunityRating';
import { StoryImageDisplay } from './StoryImageDisplay';
import { ImageIcon } from './icons/ImageIcon';
import { QuillCursor } from './QuillCursor';
import type { Font, AIRating, CommunityRating as CommunityRatingType } from '../types';
import { THEME_FONTS } from '../constants';
import { SaveIcon } from './icons/SaveIcon';
import { PencilIcon } from './icons/PencilIcon';
import { SpellCheckIcon } from './icons/SpellCheckIcon';
import { TitleSuggestions } from './TitleSuggestions';
import { DiceIcon } from './icons/DiceIcon';

interface StoryOutputProps {
  generatedTitle: string;
  onTitleChange: (title: string) => void;
  onSuggestTitles: () => void;
  titleSuggestions: string[];
  isSuggestingTitles: boolean;
  onClearSuggestions: () => void;
  generatedStory: string;
  isArticleMode: boolean;
  generatedImage: string | null;
  isGeneratingImage: boolean;
  onGenerateImage: () => void;
  currentLang: 'ar' | 'en' | 'ja';
  isLoading: boolean;
  error: string | null;
  onEvaluate: () => void;
  evaluation: string;
  isEvaluating: boolean;
  evaluationError: string | null;
  onRateStory: () => void;
  aiRating: AIRating | null;
  isRating: boolean;
  ratingError: string | null;
  communityRating: CommunityRatingType | null;
  onCommunityRate: (score: number) => void;
  storyFont: Font;
  onFontChange: (font: Font) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  isThematicFontsEnabled: boolean;
  onToggleThematicFonts: () => void;
  onToggleInspirationHub: () => void;
  onTranslate: (lang: 'en' | 'ja' | 'ar') => void;
  onShareStory: () => void;
  onSaveWork: () => void;
  isEditing: boolean;
  editedContent: string;
  setEditedContent: React.Dispatch<React.SetStateAction<string>>;
  onEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onProofread: () => void;
  isProofreading: boolean;
}

const loadingMessages = [
    "نغمس الريشة في الحبر...",
    "نستشير إلهات الشعر...",
    "نقلب صفحات المخطوطات القديمة...",
    "نجمع الكلمات من النجوم...",
    "الخيال ينسج خيوطه...",
];

const CreativeLoading: React.FC = () => {
    const [message, setMessage] = React.useState(loadingMessages[0]);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setMessage(prev => {
                const currentIndex = loadingMessages.indexOf(prev);
                const nextIndex = (currentIndex + 1) % loadingMessages.length;
                return loadingMessages[nextIndex];
            });
        }, 2000);
        return () => clearInterval(interval);
    }, []);
    
    return (
        <div className="text-center themed-text-secondary flex flex-col items-center justify-center h-full">
            <svg className="animate-spin h-8 w-8 themed-accent-text mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-lg font-semibold transition-opacity duration-500">{message}</p>
        </div>
    );
};

export const StoryOutput: React.FC<StoryOutputProps> = ({ 
  generatedTitle,
  onTitleChange,
  onSuggestTitles,
  titleSuggestions,
  isSuggestingTitles,
  onClearSuggestions,
  generatedStory,
  isArticleMode,
  generatedImage,
  isGeneratingImage,
  onGenerateImage,
  currentLang,
  isLoading, 
  error,
  onEvaluate,
  evaluation,
  isEvaluating,
  evaluationError,
  onRateStory,
  aiRating,
  isRating,
  ratingError,
  communityRating,
  onCommunityRate,
  storyFont,
  onFontChange,
  fontSize,
  onFontSizeChange,
  isThematicFontsEnabled,
  onToggleThematicFonts,
  onToggleInspirationHub,
  onTranslate,
  onShareStory,
  onSaveWork,
  isEditing,
  editedContent,
  setEditedContent,
  onEdit,
  onSaveEdit,
  onCancelEdit,
  onProofread,
  isProofreading,
}) => {
  const [isPecking, setIsPecking] = useState(false);
  const peckTimeoutRef = useRef<number | null>(null);
  
  const handleCharacterTyped = useCallback(() => {
    setIsPecking(true);
    if (peckTimeoutRef.current) {
        clearTimeout(peckTimeoutRef.current);
    }
    peckTimeoutRef.current = window.setTimeout(() => setIsPecking(false), 150);
  }, []);

  const typedStory = useTypingEffect(generatedStory, 20, handleCharacterTyped);
  const isTyping = React.useMemo(() => generatedStory.length > 0 && typedStory.length < generatedStory.length, [generatedStory, typedStory]);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const [cursorPosition, setCursorPosition] = useState<{ x: number; y: number } | null>(null);
  
  useEffect(() => {
    return () => {
      if (peckTimeoutRef.current) {
        clearTimeout(peckTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const cursorEl = cursorRef.current;
    if (isTyping && cursorEl) {
        const observer = new ResizeObserver(() => {
            if (cursorRef.current) {
                const rect = cursorRef.current.getBoundingClientRect();
                setCursorPosition({
                    x: rect.right - (rect.width / 2),
                    y: rect.top + (rect.height / 2),
                });
            }
        });
        observer.observe(cursorEl);
        const rect = cursorEl.getBoundingClientRect();
        if (rect.width > 0) {
             setCursorPosition({
                x: rect.right - (rect.width / 2),
                y: rect.top + (rect.height / 2),
            });
        }

        return () => observer.disconnect();
    } else {
        setCursorPosition(null);
    }
  }, [isTyping, typedStory]);

  const getFontForParagraph = useCallback((paragraph: string): string => {
      if (currentLang !== 'ar' || !isThematicFontsEnabled) {
          return currentLang === 'ja' ? "'Noto Sans JP', sans-serif" : storyFont.family;
      }

      const trimmedParagraph = paragraph.trim();
      if (!trimmedParagraph) return storyFont.family;

      if (THEME_FONTS.dialogue.isDialogue?.(trimmedParagraph)) {
          return THEME_FONTS.dialogue.fontFamily;
      }
      for (const themeKey in THEME_FONTS) {
          if (themeKey === 'dialogue') continue;
          const theme = THEME_FONTS[themeKey];
          if (theme.keywords) {
              for (const keyword of theme.keywords) {
                  if (trimmedParagraph.includes(keyword)) {
                      return theme.fontFamily;
                  }
              }
          }
      }
      return storyFont.family;
  }, [storyFont, isThematicFontsEnabled, currentLang]);

  const renderContent = () => {
    if (isLoading) return <CreativeLoading />;
    if (error && !generatedStory) return <p className="themed-error-text text-center font-semibold">{error}</p>;
    
    if (isEditing) {
        return (
            <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="w-full h-full bg-transparent focus:outline-none themed-text-primary p-0 leading-loose"
                style={{ fontFamily: storyFont.family, direction: currentLang === 'ar' ? 'rtl' : 'ltr', minHeight: '300px', resize: 'vertical', fontSize: `${fontSize}px` }}
                autoFocus
            />
        );
    }

    if (generatedStory) {
        const paragraphs = typedStory.split('\n');
        return (
            <div>
            {paragraphs.map((paragraph, index) => {
                const isLastParagraph = index === paragraphs.length - 1;
                const textToDisplay = isLastParagraph && isTyping ? paragraph.slice(0, -1) : paragraph;
                const charToAnimate = isLastParagraph && isTyping ? paragraph.slice(-1) : null;

                return (
                <p
                    key={index}
                    className="leading-loose mb-4"
                    style={{ fontFamily: getFontForParagraph(paragraph), fontSize: `${fontSize}px` }}
                    dir={currentLang === 'ar' ? 'rtl' : 'ltr'}
                >
                    {textToDisplay}
                    {charToAnimate && <span className="animate-ink-spread">{charToAnimate}</span>}
                    {isLastParagraph && <span ref={cursorRef} className="inline-block w-0 h-0">&nbsp;</span>}
                    {!paragraph && <>&nbsp;</>}
                </p>
                );
            })}
            {!isTyping && !isArticleMode && currentLang === 'ar' && (
                <div className="text-center font-bold mt-8 italic themed-text-secondary" style={{ fontFamily: "'Scheherazade New', serif" }}>
                    ~ النهاية ~
                </div>
            )}
            </div>
        );
    }
    return (
      <div className="text-center themed-text-secondary flex flex-col items-center justify-center h-full">
        <h3 className="text-xl font-bold mb-2">مساحة الإبداع</h3>
        <p>سيظهر إبداعك النصي هنا.</p>
        <p>املأ التفاصيل على اليسار ودع السحر يبدأ!</p>
      </div>
    );
  };

  const actionButtonClass = "bg-[var(--color-accent-hover)] hover:bg-[var(--color-accent)] disabled:opacity-50 disabled:cursor-not-allowed text-[var(--color-button-text)] font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2 transition-all duration-200 transform hover:scale-105 active:scale-95 border themed-border shadow-md";

  return (
    <div id="story-output-container" className="themed-bg-secondary p-6 rounded-lg themed-shadow-lg flex flex-col relative flex-grow backdrop-blur-sm">
      <QuillCursor position={cursorPosition} isVisible={isTyping} isPecking={isPecking} />
      <div className="flex justify-between items-center mb-4 pb-3 themed-border border-b-2 no-print">
        <div className="flex items-baseline gap-2">
          <h2 className="text-xl font-bold themed-text-primary">{isArticleMode ? 'المقال المولّد' : 'القصة المولّدة'}</h2>
          {generatedStory && !isLoading && (
            <span className="text-sm font-normal themed-text-secondary">
              ({(isEditing ? editedContent : generatedStory).length} حرفًا)
            </span>
          )}
        </div>
        <StoryToolbar
          generatedStory={generatedStory}
          generatedTitle={generatedTitle}
          isLoading={isLoading}
          storyFont={storyFont}
          onFontChange={onFontChange}
          fontSize={fontSize}
          // FIX: Pass `onFontSizeChange` prop instead of undefined `setFontSize`.
          onFontSizeChange={onFontSizeChange}
          isThematicFontsEnabled={isThematicFontsEnabled}
          onToggleThematicFonts={onToggleThematicFonts}
          onToggleInspirationHub={onToggleInspirationHub}
          onTranslate={onTranslate}
          currentLang={currentLang}
          onShareStory={onShareStory}
        />
      </div>

      <div id="story-content" className="themed-text-primary overflow-y-auto flex-grow bg-[var(--color-bg-parchment)]/50 p-6 rounded-md shadow-inner min-h-[400px]" style={{ fontFamily: !isThematicFontsEnabled ? storyFont.family : undefined }}>
        {generatedImage && <StoryImageDisplay imageBase64={generatedImage} />}
        {isGeneratingImage && (
            <div className="text-center themed-text-secondary flex flex-col items-center justify-center my-4">
                <svg className="animate-spin h-6 w-6 themed-accent-text mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p>الريشة السحرية ترسم رؤيتك...</p>
            </div>
        )}
        {error && generatedStory && <p className="themed-error-text text-center font-semibold mb-4">{error}</p>}
        
        {generatedTitle && !isEditing && (
            <div className="relative">
              <h1 
                  className="text-3xl md:text-4xl font-bold text-center mb-8 themed-text-primary" 
                  style={{ fontFamily: "'Aref Ruqaa', serif" }}
              >
                  {generatedTitle}
              </h1>
              <button 
                  onClick={onSuggestTitles} 
                  disabled={isSuggestingTitles}
                  className="absolute -top-2 right-1/2 translate-x-[calc(50%+100px)] p-1.5 rounded-full themed-accent-soft-bg-hover transition-transform transform hover:scale-110 active:scale-95"
                  title="اقتراح عناوين بديلة"
              >
                {isSuggestingTitles ? (
                   <svg className="animate-spin h-5 w-5 themed-accent-text" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                ) : (
                  <DiceIcon className="w-5 h-5 themed-accent-text"/>
                )}
              </button>
               <TitleSuggestions 
                  suggestions={titleSuggestions} 
                  onSelect={onTitleChange} 
                  onClose={onClearSuggestions} 
                />
            </div>
        )}

        {renderContent()}
      </div>

       {generatedStory && (
           <div className="mt-4 pt-4 themed-border border-t-2 no-print">
               <div className="flex flex-wrap justify-end gap-2">
                   {isEditing ? (
                       <>
                           <button onClick={onProofread} disabled={isProofreading || isTyping} className={actionButtonClass}>
                               <SpellCheckIcon className="w-4 h-4" />
                               <span>{isProofreading ? 'جاري التدقيق...' : 'تصحيح إملائي'}</span>
                           </button>
                           <button onClick={onCancelEdit} disabled={isTyping} className={`${actionButtonClass} bg-[var(--color-bg-subtle)] hover:bg-[var(--color-border)] text-[var(--color-text-primary)]`}>
                               <span>إلغاء</span>
                           </button>
                           <button onClick={onSaveEdit} disabled={isTyping} className={actionButtonClass}>
                               <SaveIcon className="w-4 h-4" />
                               <span>حفظ التعديلات</span>
                           </button>
                       </>
                   ) : (
                       <>
                           <button onClick={onProofread} disabled={isProofreading || isTyping} className={actionButtonClass}>
                               <SpellCheckIcon className="w-4 h-4" />
                               <span>{isProofreading ? 'جاري التدقيق...' : 'تصحيح إملائي'}</span>
                           </button>
                           <button onClick={onEdit} disabled={isTyping} className={actionButtonClass}>
                               <PencilIcon className="w-4 h-4" />
                               <span>تعديل النص</span>
                           </button>
                           <button onClick={onSaveWork} disabled={isTyping} className={actionButtonClass}>
                               <SaveIcon className="w-4 h-4" />
                               <span>حفظ العمل</span>
                           </button>
                           {!isArticleMode && (
                               <>
                                   <button onClick={onGenerateImage} disabled={isGeneratingImage || isTyping} className={actionButtonClass}>
                                       <ImageIcon className="w-4 h-4" />
                                       {isGeneratingImage ? 'جاري الرسم...' : 'صنع صورة للقصة'}
                                   </button>
                                   <button onClick={onRateStory} disabled={isRating || isTyping} className={actionButtonClass}>
                                       <QuillIcon className="w-4 h-4" />
                                       {isRating ? 'الناقد يحلل...' : 'قيّم القصة'}
                                   </button>
                                   <button onClick={onEvaluate} disabled={isEvaluating || isTyping} className={actionButtonClass}>
                                       <QuillIcon className="w-4 h-4" />
                                       {isEvaluating ? 'الناقد يقرأ...' : 'اطلب رأي الناقد'}
                                   </button>
                                </>
                           )}
                       </>
                   )}
               </div>
               {!isEditing && !isArticleMode && (
                <>
                  <AIRatingDisplay rating={aiRating} isRating={isRating} error={ratingError} />
                  <StoryEvaluation 
                        evaluation={evaluation} 
                        isEvaluating={isEvaluating} 
                        error={evaluationError} 
                  />
                  <CommunityRating rating={communityRating} onRate={onCommunityRate} />
                </>
               )}
           </div>
       )}
    </div>
  );
};