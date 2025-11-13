// FIX: Add missing Web Speech API type definitions to resolve compilation errors.
// These types are not always included in default TypeScript DOM typings.
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
  start(): void;
  stop(): void;
}

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GENRES, STYLES, REWRITE_STYLES, CONTINUATION_STYLES, CONTINUATION_LENGTHS, HYPER_DRAMA_STYLE, ARTICLE_TONES, REWRITE_STYLES as ARTICLE_REWRITE_STYLES, ARTICLE_LENGTHS, STORY_LENGTHS } from '../constants';
import { SparklesIcon } from './icons/SparklesIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { InfoIcon } from './icons/InfoIcon';
import { Tooltip } from './Tooltip';
import { PasteIcon } from './icons/PasteIcon';
import type { Mode, StoryLength } from '../types';
import { NewFileIcon } from './icons/NewFileIcon';
import { DirectorIcon } from './icons/DirectorIcon';

interface StoryControlsProps {
  mode: Mode;
  setMode: (mode: Mode) => void;
  contentType: 'story' | 'article';
  setContentType: (type: 'story' | 'article') => void;

  // Story: Generate
  prompt: string;
  setPrompt: React.Dispatch<React.SetStateAction<string>>;
  genre: string;
  setGenre: (value: string) => void;
  style: string;
  setStyle: (value: string) => void;
  storyLength: StoryLength;
  setStoryLength: (value: StoryLength) => void;

  // Story: Rewrite
  originalStory: string;
  setOriginalStory: (value: string) => void;
  rewriteStyle: string;
  setRewriteStyle: (value: string) => void;
  rewriteLength: string;
  setRewriteLength: (value: string) => void;

  // Story: Extend
  storyToContinue: string;
  setStoryToContinue: (value: string) => void;
  continuationStyle: string;
  setContinuationStyle: (value: string) => void;
  continuationLength: string;
  setContinuationLength: (value: string) => void;

  // Article: Generate
  articleTopic: string;
  setArticleTopic: (value: string) => void;
  articleTone: string;
  setArticleTone: (value: string) => void;
  articleLength: string;
  setArticleLength: (value: string) => void;

  // Article: Rewrite
  originalArticle: string;
  setOriginalArticle: (value: string) => void;
  articleRewriteStyle: string;
  setArticleRewriteStyle: (value: string) => void;
  
  // Common
  onSubmit: () => void;
  isLoading: boolean;
  onNewWork: () => void;
  onToggleDramaticEffectsPanel: () => void;
}

const ContentTypeButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 py-3 px-2 text-lg font-bold transition-all duration-300 focus:outline-none themed-ring-focus focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-bg-parchment)] rounded-md ${
        active
          ? 'themed-accent-bg themed-shadow-lg scale-105'
          : 'themed-bg-secondary themed-text-secondary hover:themed-text-primary'
      }`}
    >
      {children}
    </button>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 py-3 px-2 text-sm font-bold transition-colors duration-200 focus:outline-none themed-ring-focus focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-bg-parchment)] rounded-t-md ${
      active
        ? 'themed-text-primary border-b-2 themed-border'
        : 'themed-text-secondary themed-accent-soft-bg-hover'
    }`}
  >
    {children}
  </button>
);

const baseInputClassName = "w-full bg-[var(--color-bg-parchment)] border themed-border rounded-md p-3 themed-text-primary themed-ring-focus focus:ring-2 focus:border-[var(--color-accent)] transition-colors duration-200 themed-placeholder shadow-inner";
const controlButtonClass = "absolute top-3 p-2 rounded-full transition-colors duration-200 focus:outline-none themed-ring-focus focus:ring-2 themed-text-secondary themed-accent-soft-bg-hover";


export const StoryControls: React.FC<StoryControlsProps> = (props) => {
  const {
    mode, setMode, contentType, setContentType,
    prompt, setPrompt, genre, setGenre, style, setStyle, storyLength, setStoryLength,
    originalStory, setOriginalStory, rewriteStyle, setRewriteStyle, rewriteLength, setRewriteLength,
    storyToContinue, setStoryToContinue, continuationStyle, setContinuationStyle, continuationLength, setContinuationLength,
    articleTopic, setArticleTopic, articleTone, setArticleTone, articleLength, setArticleLength,
    originalArticle, setOriginalArticle, articleRewriteStyle, setArticleRewriteStyle,
    onSubmit, isLoading, onNewWork, onToggleDramaticEffectsPanel
  } = props;

  const [isListening, setIsListening] = useState(false);
  const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechRecognitionSupported(true);
      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-SA';
      recognition.continuous = true;
      recognition.interimResults = false;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setPrompt(prevPrompt => (prevPrompt ? `${prevPrompt} ${finalTranscript.trim()}` : finalTranscript.trim()).trim());
        }
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setSpeechRecognitionSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [setPrompt]);

  const handleToggleListening = useCallback(() => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("Could not start recognition:", e);
      }
    }
  }, [isListening]);
  
  const handlePaste = useCallback(async (setter: (value: string) => void) => {
      try {
          const text = await navigator.clipboard.readText();
          setter(text);
      } catch (err) {
          console.error('Failed to read clipboard contents: ', err);
          alert('فشل لصق النص. يرجى التأكد من منح الإذن بالوصول إلى الحافظة.');
      }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const getButtonText = () => {
    if (isLoading) {
      switch (mode) {
        case 'generate': return 'جاري التأليف...';
        case 'rewrite': return 'جاري إعادة الصياغة...';
        case 'extend': return 'جاري إكمال القصة...';
        case 'generate-article': return 'جاري كتابة المقال...';
        case 'rewrite-article': return 'جاري إعادة صياغة المقال...';
      }
    }
    switch (mode) {
      case 'generate': return 'اكتب يا قلم';
      case 'rewrite': return 'أعد صياغة القصة';
      case 'extend': return 'أكمل القصة';
      case 'generate-article': return 'أنشئ المقال';
      case 'rewrite-article': return 'أعد صياغة المقال';
    }
  };

  const LabelWithTooltip: React.FC<{ htmlFor: string; label: string; tooltip: string; }> = ({ htmlFor, label, tooltip }) => (
    <label htmlFor={htmlFor} className="flex items-center gap-2 text-sm font-bold themed-text-secondary mb-2">
      <span>{label}</span>
      <Tooltip text={tooltip}>
          <InfoIcon className="w-4 h-4 cursor-help" />
      </Tooltip>
    </label>
  );

  return (
    <div className="themed-bg-secondary p-6 rounded-lg themed-shadow-lg h-full flex flex-col backdrop-blur-sm">
       <div className="flex items-center justify-between mb-6">
           <div className="flex gap-4 flex-grow">
               <ContentTypeButton active={contentType === 'story'} onClick={() => { setContentType('story'); setMode('generate'); }}>
                   قصص
               </ContentTypeButton>
                <ContentTypeButton active={contentType === 'article'} onClick={() => { setContentType('article'); setMode('generate-article'); }}>
                    مقالات
                </ContentTypeButton>
           </div>
           <button 
                onClick={onNewWork}
                className="p-3 ml-4 rounded-lg transition-all duration-200 transform hover:scale-110 active:scale-100 focus:outline-none themed-ring-focus focus:ring-2 themed-text-secondary themed-accent-soft-bg-hover"
                title="مخطوطة جديدة"
            >
               <NewFileIcon className="w-6 h-6" />
           </button>
       </div>
       
       <div className="flex themed-border border-b-2 mb-6">
        {contentType === 'story' ? (
          <>
            <TabButton active={mode === 'generate'} onClick={() => setMode('generate')}>إنشاء</TabButton>
            <TabButton active={mode === 'rewrite'} onClick={() => setMode('rewrite')}>إعادة صياغة</TabButton>
            <TabButton active={mode === 'extend'} onClick={() => setMode('extend')}>إكمال</TabButton>
          </>
        ) : (
          <>
            <TabButton active={mode === 'generate-article'} onClick={() => setMode('generate-article')}>إنشاء</TabButton>
            <TabButton active={mode === 'rewrite-article'} onClick={() => setMode('rewrite-article')}>إعادة صياغة</TabButton>
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 flex-grow">
        {mode === 'generate' && (
          <>
            <div>
              <LabelWithTooltip htmlFor="prompt" label="اكتب فكرتك أو بداية قصتك" tooltip="هنا تضع الفكرة الأساسية التي سيبني عليها الذكاء الاصطناعي القصة. كن وصفيًا قدر الإمكان!" />
              <div className="relative">
                <textarea
                  id="prompt"
                  rows={5}
                  className={`${baseInputClassName} pr-12`}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="مثال: أميرة محبوسة في برج تحرسها تنيناً..."
                />
                <button
                  type="button"
                  onClick={handleToggleListening}
                  disabled={!speechRecognitionSupported}
                  className={`${controlButtonClass} right-3
                    ${isListening ? 'text-red-600 bg-red-100/80 animate-pulse' : ''}
                    ${!speechRecognitionSupported ? 'cursor-not-allowed opacity-50' : ''}`}
                  title={speechRecognitionSupported ? (isListening ? 'إيقاف التسجيل' : 'بدء التسجيل الصوتي') : 'المتصفح لا يدعم هذه الميزة'}
                >
                  <MicrophoneIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
             <div className="grid grid-cols-2 gap-4">
                 <div>
                    <LabelWithTooltip htmlFor="genre" label="نوع القصة" tooltip="اختر النوع الأدبي لقصتك." />
                    <select id="genre" className={baseInputClassName} value={genre} onChange={(e) => setGenre(e.target.value)}>
                        {GENRES.map((g) => (<option key={g} value={g}>{g}</option>))}
                    </select>
                </div>
                 <div>
                    <LabelWithTooltip htmlFor="style" label="أسلوب الكتابة" tooltip="يحدد هذا الخيار النبرة العامة للكتابة." />
                    <select id="style" className={baseInputClassName} value={style} onChange={(e) => setStyle(e.target.value)}>
                        {STYLES.map((s) => (<option key={s} value={s}>{s}</option>))}
                    </select>
                </div>
            </div>
            <div>
                <LabelWithTooltip htmlFor="storyLength" label="طول القصة" tooltip="حدد الطول التقريبي للقصة." />
                <select 
                    id="storyLength" 
                    className={baseInputClassName} 
                    value={storyLength.value} 
                    onChange={(e) => setStoryLength(STORY_LENGTHS.find(l => l.value === e.target.value) || STORY_LENGTHS[1])}
                >
                    {STORY_LENGTHS.map((l) => (<option key={l.value} value={l.value}>{l.label}</option>))}
                </select>
            </div>
            <button
              type="button"
              onClick={onToggleDramaticEffectsPanel}
              className="w-full text-sm font-bold themed-text-secondary border-2 border-dashed themed-border rounded-md p-3 hover:themed-accent-soft-bg transition-colors flex items-center justify-center gap-2"
            >
              <DirectorIcon className="w-4 h-4" />
              <span>إضافة مؤثرات درامية خاصة</span>
            </button>
          </>
        )}
        
        {mode === 'rewrite' && (
            <>
                <div>
                    <LabelWithTooltip htmlFor="originalStory" label="القصة الأصلية" tooltip="الصق هنا النص الكامل الذي ترغب في إعادة صياغته." />
                    <div className="relative">
                        <textarea id="originalStory" rows={6} className={`${baseInputClassName} pr-12`} value={originalStory} onChange={(e) => setOriginalStory(e.target.value)} placeholder="الصق النص هنا..." />
                        <button type="button" onClick={() => handlePaste(setOriginalStory)} className={`${controlButtonClass} right-3`} title="لصق النص"><PasteIcon className="w-5 h-5" /></button>
                    </div>
                </div>
                <div>
                    <LabelWithTooltip htmlFor="rewriteStyle" label="أسلوب إعادة الصياغة" tooltip="اختر كيف تريد تغيير النص." />
                    <select id="rewriteStyle" className={baseInputClassName} value={rewriteStyle} onChange={(e) => setRewriteStyle(e.target.value)}>
                        {REWRITE_STYLES.map((s) => (<option key={s} value={s}>{s}</option>))}
                    </select>
                </div>
                {rewriteStyle === HYPER_DRAMA_STYLE && (
                    <div>
                        <LabelWithTooltip htmlFor="rewriteLength" label="الطول المطلوب" tooltip="عند اختيار الأسلوب الدرامي الفائق، حدد الطول المستهدف." />
                        <input type="text" id="rewriteLength" className={baseInputClassName} value={rewriteLength} onChange={(e) => setRewriteLength(e.target.value)} placeholder="مثال: فصل كامل من 1500 كلمة" />
                    </div>
                )}
            </>
        )}

        {mode === 'extend' && (
            <>
                <div>
                    <LabelWithTooltip htmlFor="storyToContinue" label="بداية القصة" tooltip="الصق هنا بداية القصة التي تريد إكمالها." />
                    <div className="relative">
                        <textarea id="storyToContinue" rows={6} className={`${baseInputClassName} pr-12`} value={storyToContinue} onChange={(e) => setStoryToContinue(e.target.value)} placeholder="الصق بداية القصة هنا..." />
                         <button type="button" onClick={() => handlePaste(setStoryToContinue)} className={`${controlButtonClass} right-3`} title="لصق النص"><PasteIcon className="w-5 h-5" /></button>
                    </div>
                </div>
                <div>
                    <LabelWithTooltip htmlFor="continuationStyle" label="أسلوب الإكمال" tooltip="حدد النبرة التي يجب أن تتبعها التكملة." />
                    <select id="continuationStyle" className={baseInputClassName} value={continuationStyle} onChange={(e) => setContinuationStyle(e.target.value)}>
                        {CONTINUATION_STYLES.map((s) => (<option key={s} value={s}>{s}</option>))}
                    </select>
                </div>
                <div>
                    <LabelWithTooltip htmlFor="continuationLength" label="طول التكملة" tooltip="حدد حجم النص الذي سيتم إضافته." />
                    <select id="continuationLength" className={baseInputClassName} value={continuationLength} onChange={(e) => setContinuationLength(e.target.value)}>
                        {CONTINUATION_LENGTHS.map((len) => (<option key={len} value={len}>{len}</option>))}
                    </select>
                </div>
            </>
        )}
        
        {mode === 'generate-article' && (
          <>
            <div>
              <LabelWithTooltip htmlFor="articleTopic" label="موضوع المقال" tooltip="اكتب الموضوع الرئيسي الذي تريد الكتابة عنه." />
              <textarea id="articleTopic" rows={4} className={baseInputClassName} value={articleTopic} onChange={(e) => setArticleTopic(e.target.value)} placeholder="مثال: تاريخ استكشاف الفضاء" />
            </div>
            <div>
              <LabelWithTooltip htmlFor="articleTone" label="أسلوب المقال" tooltip="اختر النبرة العامة للمقال." />
              <select id="articleTone" className={baseInputClassName} value={articleTone} onChange={(e) => setArticleTone(e.target.value)}>
                {ARTICLE_TONES.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <LabelWithTooltip htmlFor="articleLength" label="طول المقال" tooltip="حدد الطول التقريبي للمقال." />
              <select id="articleLength" className={baseInputClassName} value={articleLength} onChange={(e) => setArticleLength(e.target.value)}>
                {ARTICLE_LENGTHS.map((l) => (<option key={l} value={l}>{l}</option>))}
              </select>
            </div>
          </>
        )}

        {mode === 'rewrite-article' && (
          <>
            <div>
              <LabelWithTooltip htmlFor="originalArticle" label="المقال الأصلي" tooltip="الصق هنا المقال الذي ترغب في إعادة صياغته." />
              <div className="relative">
                <textarea id="originalArticle" rows={8} className={`${baseInputClassName} pr-12`} value={originalArticle} onChange={(e) => setOriginalArticle(e.target.value)} placeholder="الصق المقال هنا..." />
                <button type="button" onClick={() => handlePaste(setOriginalArticle)} className={`${controlButtonClass} right-3`} title="لصق النص"><PasteIcon className="w-5 h-5" /></button>
              </div>
            </div>
            <div>
              <LabelWithTooltip htmlFor="articleRewriteStyle" label="أسلوب إعادة الصياغة" tooltip="اختر كيف تريد تحسين أو تغيير المقال." />
              <select id="articleRewriteStyle" className={baseInputClassName} value={articleRewriteStyle} onChange={(e) => setArticleRewriteStyle(e.target.value)}>
                {ARTICLE_REWRITE_STYLES.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
          </>
        )}


        <div className="mt-auto pt-6">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 themed-accent-bg font-bold py-4 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-100 themed-shadow-xl border themed-border"
          >
            <SparklesIcon className="w-5 h-5" />
            {getButtonText()}
          </button>
        </div>
      </form>
    </div>
  );
};