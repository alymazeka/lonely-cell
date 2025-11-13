

import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { Chat } from '@google/genai';
import { Header } from './components/Header';
import { StoryControls } from './components/StoryControls';
import { StoryOutput } from './components/StoryOutput';
import { ChatContainer } from './components/ChatContainer';
import { InspirationHub } from './components/InspirationHub';
import { SplashScreen } from './components/SplashScreen';
import { Footer } from './components/Footer';
import { SavedWorksDrawer } from './components/SavedWorksDrawer';
import { DramaticEffectsPanel } from './components/DramaticEffectsPanel';
import { ContentSidebar } from './components/ContentSidebar';
import { WorldBookModal } from './components/WorldBookModal';
import { TitleSuggestions } from './components/TitleSuggestions';
import { getGenerateStoryPrompt, getRewriteStoryPrompt, getExtendStoryPrompt, getStoryEvaluationPrompt, ai, getInspirationPrompt, getStoryRatingPrompt, getTranslateStoryPrompt, getImageGenerationContents, getGenerateArticlePrompt, getRewriteArticlePrompt, getProofreadPrompt, getCharacterAnalysisPrompt, getHeadlinesAnalysisPrompt, getTitleSuggestionsPrompt, getLoreDetailPrompt } from './services/geminiService';
import { extractColorsFromImage } from './services/colorExtractorService';
import { GENRES, STYLES, REWRITE_STYLES, CONTINUATION_STYLES, CONTINUATION_LENGTHS, HYPER_DRAMA_STYLE, FONTS, ARTICLE_TONES, ARTICLE_LENGTHS, ARTICLE_REWRITE_STYLES, STORY_LENGTHS, THEMATIC_MUSIC_TRACKS } from './constants';
import type { GenerateStoryParams, RewriteStoryParams, ExtendStoryParams, Mode, Font, ChatMessage, InspirationType, AIRating, CommunityRating, GenerateArticleParams, RewriteArticleParams, SavedWork, DramaticEffects, Character, Headline, StoryLength, MusicTrack, WorldBookData } from './types';

// Simple hash function to create a unique key for each story for storage
const createStoryKey = (story: string): string => {
  let hash = 0;
  for (let i = 0; i < story.length; i++) {
    const char = story.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return `story_${hash}`;
};


function App() {
  // UI State
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [isThemeLoading, setIsThemeLoading] = useState<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isEffectsPanelOpen, setIsEffectsPanelOpen] = useState<boolean>(false);
  const [isWorldBookOpen, setIsWorldBookOpen] = useState<boolean>(false);

  // Music State
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.2);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack>(THEMATIC_MUSIC_TRACKS[0]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Common state
  const [generatedStory, setGeneratedStory] = useState<string>('');
  const [generatedTitle, setGeneratedTitle] = useState<string>('');
  const [titleSuggestions, setTitleSuggestions] = useState<string[]>([]);
  const [isSuggestingTitles, setIsSuggestingTitles] = useState<boolean>(false);
  const [originalStoryForTranslation, setOriginalStoryForTranslation] = useState<string>('');
  const [currentLang, setCurrentLang] = useState<'ar' | 'en' | 'ja'>('ar');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [storyFont, setStoryFont] = useState<Font>(FONTS[0]);
  const [fontSize, setFontSize] = useState<number>(18);
  const [isThematicFontsEnabled, setIsThematicFontsEnabled] = useState<boolean>(true);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedContent, setEditedContent] = useState<string>('');
  const [isProofreading, setIsProofreading] = useState<boolean>(false);
  
  // Mode state
  const [mode, setMode] = useState<Mode>('generate');
  const [contentType, setContentType] = useState<'story' | 'article'>('story');

  // Chat state
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Evaluation & Rating state
  const [evaluation, setEvaluation] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [aiRating, setAiRating] = useState<AIRating | null>(null);
  const [isRating, setIsRating] = useState<boolean>(false);
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [communityRating, setCommunityRating] = useState<CommunityRating | null>(null);
  const [storyKey, setStoryKey] = useState<string>('');
  
  // Content Analysis State
  const [characters, setCharacters] = useState<Character[]>([]);
  const [headlines, setHeadlines] = useState<Headline[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Archive state
  const [savedWorks, setSavedWorks] = useState<SavedWork[]>([]);

  // Inspiration Hub state
  const [showInspirationHub, setShowInspirationHub] = useState<boolean>(false);
  const [inspiration, setInspiration] = useState<string>('');
  const [isInspirationLoading, setIsInspirationLoading] = useState<boolean>(false);

  // World Book State
  const [worldBookData, setWorldBookData] = useState<WorldBookData>({ characters: [], places: [], items: [] });

  // Story: Generate mode state
  const [prompt, setPrompt] = useState<string>('فارس شجاع يكتشف قلعة مسكونة في غابة سحرية.');
  const [genre, setGenre] = useState<string>(GENRES[1]);
  const [style, setStyle] = useState<string>(STYLES[0]);
  const [storyLength, setStoryLength] = useState<StoryLength>(STORY_LENGTHS[1]);
  const [dramaticEffects, setDramaticEffects] = useState<Partial<DramaticEffects>>({});

  // Story: Rewrite mode state
  const [originalStory, setOriginalStory] = useState<string>('');
  const [rewriteStyle, setRewriteStyle] = useState<string>(REWRITE_STYLES[0]);
  const [rewriteLength, setRewriteLength] = useState<string>('حوالي 500 كلمة');

  // Story: Extend mode state
  const [storyToContinue, setStoryToContinue] = useState<string>('');
  const [continuationStyle, setContinuationStyle] = useState<string>(CONTINUATION_STYLES[0]);
  const [continuationLength, setContinuationLength] = useState<string>(CONTINUATION_LENGTHS[1]);

  // Article: Generate mode state
  const [articleTopic, setArticleTopic] = useState<string>('تأثير الذكاء الاصطناعي على مستقبل الوظائف');
  const [articleTone, setArticleTone] = useState<string>(ARTICLE_TONES[0]);
  const [articleLength, setArticleLength] = useState<string>(ARTICLE_LENGTHS[1]);

  // Article: Rewrite mode state
  const [originalArticle, setOriginalArticle] = useState<string>('');
  const [articleRewriteStyle, setArticleRewriteStyle] = useState<string>(ARTICLE_REWRITE_STYLES[0]);


  useEffect(() => {
    audioRef.current = document.getElementById('background-music') as HTMLAudioElement;
    
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialDarkMode = savedTheme ? savedTheme === 'dark' : prefersDark;
    setIsDarkMode(initialDarkMode);
    
    const loadedWorks = localStorage.getItem('savedWorks');
    if (loadedWorks) setSavedWorks(JSON.parse(loadedWorks));

    const loadedWorldBook = localStorage.getItem('worldBookData');
    if (loadedWorldBook) setWorldBookData(JSON.parse(loadedWorldBook));

  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);
  
  useEffect(() => {
    if (generatedStory) {
      const key = createStoryKey(generatedStory);
      setStoryKey(key);
      const savedRating = localStorage.getItem(key);
      if (savedRating) {
        setCommunityRating(JSON.parse(savedRating));
      } else {
        setCommunityRating({ totalScore: 0, voteCount: 0 });
      }
    } else {
      setStoryKey('');
      setCommunityRating(null);
    }
  }, [generatedStory]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  
  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = volume;
    }
  }, [volume]);

  // Effect to handle changing the audio track source
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && audio.src !== currentTrack.url) {
        const wasPlaying = isMusicPlaying;
        audio.src = currentTrack.url;
        audio.load(); // Explicitly load the new source
        if (wasPlaying) {
            // play() returns a promise. Handle it to avoid race conditions.
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.error("Error playing new track:", error);
                    // If autoplay is blocked or fails, sync the state back
                    setIsMusicPlaying(false);
                });
            }
        }
    }
  }, [currentTrack]);

  // Effect to handle play/pause state from the UI toggle
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
        if (isMusicPlaying) {
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.error("Error toggling play:", error);
                    setIsMusicPlaying(false);
                });
            }
        } else {
            audio.pause();
        }
    }
  }, [isMusicPlaying]);
  
  const toggleMusic = useCallback(() => {
      // This function now only needs to toggle the state.
      // The useEffect hooks will handle the audio element logic.
      setIsMusicPlaying(prev => !prev);
  }, []);

  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume);
  }, []);

  const handleThemeImageUpload = useCallback(async (file: File) => {
    setIsThemeLoading(true);
    try {
      const colors = await extractColorsFromImage(file);
      const styleElement = document.getElementById('dynamic-theme-styles');
      if (styleElement) {
        const newLightVars = `
          --color-bg-parchment: ${colors.light.parchment};
          --color-bg-secondary: ${colors.light.secondaryBg};
          --color-bg-subtle: ${colors.light.subtleBg};
          --color-text-primary: ${colors.light.primaryText};
          --color-text-secondary: ${colors.light.secondaryText};
          --color-text-placeholder: ${colors.light.placeholderText};
          --color-accent: ${colors.light.accent};
          --color-accent-hover: ${colors.light.accentHover};
          --color-accent-soft: ${colors.light.accentSoft};
          --color-accent-soft-hover: ${colors.light.accentSoftHover};
          --color-border: ${colors.light.border};
          --color-button-text: ${colors.light.buttonText};
          --color-shadow: ${colors.light.shadow};
          --color-error: #991b1b;
        `;
        const newDarkVars = `
          --color-bg-parchment: ${colors.dark.parchment};
          --color-bg-secondary: ${colors.dark.secondaryBg};
          --color-bg-subtle: ${colors.dark.subtleBg};
          --color-text-primary: ${colors.dark.primaryText};
          --color-text-secondary: ${colors.dark.secondaryText};
          --color-text-placeholder: ${colors.dark.placeholderText};
          --color-accent: ${colors.dark.accent};
          --color-accent-hover: ${colors.dark.accentHover};
          --color-accent-soft: ${colors.dark.accentSoft};
          --color-accent-soft-hover: ${colors.dark.accentSoftHover};
          --color-border: ${colors.dark.border};
          --color-button-text: ${colors.dark.buttonText};
          --color-shadow: ${colors.dark.shadow};
          --color-error: #f87171;
        `;
         const baseRules = document.getElementById('dynamic-theme-styles')?.innerHTML.split('}').filter(s => !s.includes('--color')).join('}') || '';
         styleElement.innerHTML = `:root { ${newLightVars} } html.dark { ${newDarkVars} } ${baseRules}`;
      }
    } catch (err) {
      console.error("Failed to apply theme from image:", err);
      alert("لم نتمكن من استخراج الألوان من الصورة. الرجاء المحاولة مرة أخرى بصورة مختلفة.");
    } finally {
      setIsThemeLoading(false);
    }
  }, []);

  const resetStoryState = () => {
    setGeneratedStory('');
    setGeneratedTitle('');
    setOriginalStoryForTranslation('');
    setCurrentLang('ar');
    setChatSession(null);
    setEvaluation('');
    setEvaluationError(null);
    setAiRating(null);
    setRatingError(null);
    setChatHistory([]);
    setShowInspirationHub(false);
    setGeneratedImage(null);
    setIsEditing(false);
    setEditedContent('');
    setCharacters([]);
    setHeadlines([]);
    setFontSize(18);
    setTitleSuggestions([]);
  };

  const resetFormFields = () => {
    setPrompt('فارس شجاع يكتشف قلعة مسكونة في غابة سحرية.');
    setOriginalStory('');
    setStoryToContinue('');
    setArticleTopic('تأثير الذكاء الاصطناعي على مستقبل الوظائف');
    setOriginalArticle('');
  };

  const handleNewWork = useCallback(() => {
    if (generatedStory && !window.confirm("هل أنت متأكد؟ سيتم مسح العمل الحالي غير المحفوظ.")) {
      return;
    }
    resetStoryState();
    resetFormFields();
  }, [generatedStory]);

  const handleAnalyzeContent = useCallback(async (content: string, type: 'story' | 'article') => {
    if (!content) return;
    setIsAnalyzing(true);
    setCharacters([]);
    setHeadlines([]);
    try {
      if (type === 'story') {
        const { contents, config } = getCharacterAnalysisPrompt(content);
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents, config });
        const data = JSON.parse(response.text) as Character[];
        setCharacters(data);
      } else {
        const { contents, config } = getHeadlinesAnalysisPrompt(content);
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents, config });
        const data = JSON.parse(response.text) as Headline[];
        setHeadlines(data);
      }
    } catch (err) {
      console.error("Content analysis error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    resetStoryState();

    try {
        let responseText: string;
        let responseConfig: any;

        switch (mode) {
            case 'generate':
                if (!prompt) {
                    setError('الرجاء إدخال فكرة للقصة.');
                    setIsLoading(false);
                    return;
                }
                const storyParams: GenerateStoryParams = { prompt, genre, style, length: storyLength, worldBook: worldBookData, dramaticEffects };
                const { contents: storyContents, config: storyConfig } = getGenerateStoryPrompt(storyParams);
                responseText = storyContents;
                responseConfig = storyConfig;
                break;
            case 'rewrite':
                 if (!originalStory) {
                    setError('الرجاء إدخال القصة الأصلية لإعادة صياغتها.');
                    setIsLoading(false);
                    return;
                }
                const rewriteParams: RewriteStoryParams = { originalStory, rewriteStyle };
                if (rewriteStyle === HYPER_DRAMA_STYLE) {
                    rewriteParams.length = rewriteLength;
                }
                const rewritePrompt = getRewriteStoryPrompt(rewriteParams);
                const rewriteResponse = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: rewritePrompt});
                setGeneratedTitle(`إعادة صياغة: ${originalStory.substring(0, 30)}...`);
                setGeneratedStory(rewriteResponse.text);
                handleAnalyzeContent(rewriteResponse.text, 'story');
                setIsLoading(false);
                return;
            case 'extend':
                if (!storyToContinue) {
                    setError('الرجاء إدخال بداية القصة لإكمالها.');
                    setIsLoading(false);
                    return;
                }
                const extendParams: ExtendStoryParams = { storyToContinue, continuationStyle, continuationLength };
                const extendPrompt = getExtendStoryPrompt(extendParams);
                const extendResponse = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: extendPrompt});
                setGeneratedTitle(`تكملة: ${storyToContinue.substring(0, 30)}...`);
                setGeneratedStory(storyToContinue + '\n\n' + extendResponse.text);
                handleAnalyzeContent(storyToContinue + '\n\n' + extendResponse.text, 'story');
                setIsLoading(false);
                return;
            case 'generate-article':
                if (!articleTopic) {
                    setError('الرجاء إدخال موضوع للمقال.');
                    setIsLoading(false);
                    return;
                }
                const articleParams: GenerateArticleParams = { topic: articleTopic, tone: articleTone, length: articleLength };
                const { contents: articleContents, config: articleConfig } = getGenerateArticlePrompt(articleParams);
                responseText = articleContents;
                responseConfig = articleConfig;
                break;
             case 'rewrite-article':
                if (!originalArticle) {
                    setError('الرجاء إدخال المقال الأصلي لإعادة صياغته.');
                    setIsLoading(false);
                    return;
                }
                const rewriteArticleParams: RewriteArticleParams = { originalArticle, rewriteStyle: articleRewriteStyle };
                const rewriteArticlePrompt = getRewriteArticlePrompt(rewriteArticleParams);
                const rewriteArticleResponse = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: rewriteArticlePrompt });
                setGeneratedTitle(`إعادة صياغة: ${originalArticle.substring(0, 30)}...`);
                setGeneratedStory(rewriteArticleResponse.text);
                handleAnalyzeContent(rewriteArticleResponse.text, 'article');
                setIsLoading(false);
                return;

            default:
                throw new Error('Invalid mode');
        }

        if (mode === 'generate' || mode === 'generate-article') {
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: responseText, config: responseConfig });
            const data = JSON.parse(response.text);
            setGeneratedTitle(data.title);
            setGeneratedStory(data.content);
            setOriginalStoryForTranslation(data.content);
            handleAnalyzeContent(data.content, contentType);
        }

        if (contentType === 'story' && mode === 'generate') {
             const chat = ai.chats.create({ 
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: 'أنت مساعد إبداعي متخصص في كتابة القصص باللغة العربية. مهمتك هي التفاعل مع المستخدم لمساعدته في تطوير قصته. عندما يطلب المستخدم تعديلاً، أعد كتابة القصة بالكامل مع التعديل المطلوب. عندما يسأل سؤالاً، أجب عليه بإيجاز. كن متعاوناً ومبدعاً.' 
                }
            });
            setChatSession(chat);
            setChatHistory([{ role: 'model', text: 'أهلاً بك! كيف يمكنني مساعدتك في تطوير هذه القصة؟' }]);
        }

    } catch (err) {
        console.error(err);
        const errorMessage = 'حدث خطأ أثناء معالجة طلبك. الرجاء المحاولة مرة أخرى.';
        setError(errorMessage);
    } finally {
        setIsLoading(false);
    }
  }, [mode, prompt, genre, style, storyLength, worldBookData, dramaticEffects, originalStory, rewriteStyle, rewriteLength, storyToContinue, continuationStyle, continuationLength, articleTopic, articleTone, articleLength, originalArticle, articleRewriteStyle, contentType, handleAnalyzeContent]);

  const handleChatSubmit = useCallback(async (message: string) => {
    if (!chatSession || !message) return;
    setIsChatLoading(true);
    setError(null);
    const updatedHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: message }];
    setChatHistory(updatedHistory);
    try {
      const response = await chatSession.sendMessage({ message });
      const responseText = response.text;
      const isStory = responseText.length > generatedStory.length / 2 || responseText.split(' ').length > 50;
      if (isStory) {
        setGeneratedStory(responseText);
        setOriginalStoryForTranslation(responseText);
        setCurrentLang('ar');
        setEvaluation('');
        setAiRating(null);
        setGeneratedImage(null);
        handleAnalyzeContent(responseText, 'story');
      }
      setChatHistory([...updatedHistory, { role: 'model', text: responseText }]);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMessage = 'حدث خطأ أثناء المحادثة. الرجاء المحاولة مرة أخرى.';
      setChatHistory([...updatedHistory, { role: 'model', text: errorMessage }]);
    } finally {
      setIsChatLoading(false);
    }
  }, [chatSession, chatHistory, generatedStory, handleAnalyzeContent]);

  const handleEvaluateStory = useCallback(async () => {
    if (!generatedStory) return;
    setIsEvaluating(true);
    setEvaluationError(null);
    setEvaluation('');
    try {
      const evaluationPrompt = getStoryEvaluationPrompt(generatedStory);
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: evaluationPrompt,
      });
      setEvaluation(response.text);
    } catch (err) {
      console.error("Evaluation error:", err);
      setEvaluationError('عذراً، لم يتمكن الناقد من إبداء رأيه. حاول مرة أخرى.');
    } finally {
      setIsEvaluating(false);
    }
  }, [generatedStory]);

  const handleRateStory = useCallback(async () => {
      if (!generatedStory) return;
      setIsRating(true);
      setRatingError(null);
      setAiRating(null);
      try {
          const ratingPromptParams = getStoryRatingPrompt(generatedStory);
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: ratingPromptParams.contents,
              config: ratingPromptParams.config,
          });
          const ratingData = JSON.parse(response.text);
          setAiRating(ratingData);
      } catch (err) {
          console.error("Rating error:", err);
          setRatingError('عذراً، لم نتمكن من تحليل القصة. حاول مرة أخرى.');
      } finally {
          setIsRating(false);
      }
  }, [generatedStory]);

  const handleCommunityRate = useCallback((score: number) => {
    if (storyKey && communityRating) {
      const newRating: CommunityRating = {
        totalScore: communityRating.totalScore + score,
        voteCount: communityRating.voteCount + 1,
      };
      localStorage.setItem(storyKey, JSON.stringify(newRating));
      setCommunityRating(newRating);
    }
  }, [storyKey, communityRating]);

  const handleTranslateStory = useCallback(async (lang: 'en' | 'ja' | 'ar') => {
      if (!originalStoryForTranslation) return;
      if (lang === 'ar') {
          setGeneratedStory(originalStoryForTranslation);
          setCurrentLang('ar');
          return;
      }
      setIsLoading(true);
      setError(null);
      try {
          const prompt = getTranslateStoryPrompt({ story: originalStoryForTranslation, language: lang });
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
          });
          setGeneratedStory(response.text);
          setCurrentLang(lang);
      } catch (err) {
          console.error("Translate error:", err);
          setError(`فشل في ترجمة القصة إلى ${lang}.`);
      } finally {
          setIsLoading(false);
      }
  }, [originalStoryForTranslation]);

  const handleGetInspiration = useCallback(async (type: InspirationType) => {
    if (!generatedStory) {
      setInspiration("يرجى إنشاء قصة أولاً للحصول على إلهام.");
      return;
    }
    setIsInspirationLoading(true);
    setInspiration('');
    try {
        const prompt = getInspirationPrompt({ story: generatedStory, requestType: type });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        setInspiration(response.text);
    } catch (err) {
        console.error("Inspiration error:", err);
        setInspiration('حدث خطأ أثناء البحث عن الإلهام. الرجاء المحاولة مرة أخرى.');
    } finally {
        setIsInspirationLoading(false);
    }
  }, [generatedStory]);

  const handleGenerateImage = useCallback(async () => {
    if (!generatedStory) return;
    setIsGeneratingImage(true);
    setError(null);
    try {
      const { contents, config } = getImageGenerationContents(generatedStory);
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents,
        config,
      });
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          setGeneratedImage(part.inlineData.data);
          break;
        }
      }
    } catch (err) {
      console.error('Image generation error:', err);
      setError('عذراً، حدث خطأ أثناء إنشاء الصورة. حاول مرة أخرى.');
    } finally {
      setIsGeneratingImage(false);
    }
  }, [generatedStory]);
  
  const handleShareStory = useCallback(async () => {
    if (!generatedStory) return;
    const textToShare = `${generatedTitle}\n\n${generatedStory}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: generatedTitle || 'قصة من سجين الوحدة',
          text: textToShare,
        });
      } catch (error) {
        console.error('Error sharing story:', error);
      }
    } else {
      alert('ميزة المشاركة غير مدعومة في هذا المتصفح. يمكنك نسخ النص بدلاً من ذلك.');
    }
  }, [generatedStory, generatedTitle]);

  const handleSaveWork = useCallback(() => {
    const contentToSave = isEditing ? editedContent : generatedStory;
    if (!contentToSave) return;
    
    const titleToSave = generatedTitle || (contentType === 'story' ? 'قصة بدون عنوان' : 'مقال بدون عنوان');
    const newWork: SavedWork = {
        id: `work_${Date.now()}`,
        title: titleToSave,
        content: contentToSave,
        type: contentType,
        createdAt: new Date().toISOString(),
        fontSize: fontSize,
    };
    const workExists = savedWorks.some(work => work.content === newWork.content && work.title === newWork.title);
    if (workExists) {
        alert("هذا العمل محفوظ بالفعل!");
        return;
    }
    const updatedWorks = [...savedWorks, newWork];
    setSavedWorks(updatedWorks);
    localStorage.setItem('savedWorks', JSON.stringify(updatedWorks));
    if(isEditing) {
        setGeneratedStory(editedContent);
        setIsEditing(false);
    }
    alert(`تم حفظ "${titleToSave}" بنجاح!`);

  }, [generatedStory, contentType, savedWorks, isEditing, editedContent, generatedTitle, fontSize]);

  const handleLoadWork = useCallback((work: SavedWork) => {
    resetStoryState();
    setGeneratedTitle(work.title);
    setGeneratedStory(work.content);
    setOriginalStoryForTranslation(work.content);
    setContentType(work.type);
    setFontSize(work.fontSize || 18);
    handleAnalyzeContent(work.content, work.type);
    
    if (work.type === 'story') {
        setMode('generate');
        setPrompt('تم تحميل القصة من الأرشيف. يمكنك الآن استخدام المحادثة لتطويرها.');
         const chat = ai.chats.create({ 
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: 'أنت مساعد إبداعي متخصص في كتابة القصص باللغة العربية. مهمتك هي التفاعل مع المستخدم لمساعدته في تطوير قصته. عندما يطلب المستخدم تعديلاً، أعد كتابة القصة بالكامل مع التعديل المطلوب. عندما يسأل سؤالاً، أجب عليه بإيجاز. كن متعاوناً ومبدعاً.' 
          },
          history: [{ role: 'user', parts: [{ text: `هذه هي القصة التي سنعمل عليها بعنوان "${work.title}":\n\n${work.content}` }] }, {role: 'model', parts: [{ text: 'فهمت. هذه قصة رائعة! كيف يمكنني مساعدتك في تطويرها؟' }]}]
        });
        setChatSession(chat);
        setChatHistory([{ role: 'model', text: 'أهلاً بك مجدداً! كيف يمكنني مساعدتك في تطوير هذه القصة المحفوظة؟' }]);
    } else {
        setMode('generate-article');
        setArticleTopic('تم تحميل المقال من الأرشيف.');
    }
    
    setIsDrawerOpen(false);
  }, [handleAnalyzeContent]);

  const handleDeleteWork = useCallback((workId: string) => {
    if (window.confirm("هل أنت متأكد من أنك تريد حذف هذا العمل نهائيًا؟")) {
        const updatedWorks = savedWorks.filter(work => work.id !== workId);
        setSavedWorks(updatedWorks);
        localStorage.setItem('savedWorks', JSON.stringify(updatedWorks));
    }
  }, [savedWorks]);

  const handleEdit = useCallback(() => {
    setEditedContent(generatedStory);
    setIsEditing(true);
  }, [generatedStory]);
  
  const handleSaveEdit = useCallback(() => {
    setGeneratedStory(editedContent);
    setOriginalStoryForTranslation(editedContent);
    setIsEditing(false);
    handleAnalyzeContent(editedContent, contentType);
  }, [editedContent, contentType, handleAnalyzeContent]);
  
  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditedContent('');
  }, []);

  const handleProofread = useCallback(async () => {
    const contentToProofread = isEditing ? editedContent : generatedStory;
    if (!contentToProofread) return;
    setIsProofreading(true);
    setError(null);
    try {
        const prompt = getProofreadPrompt(contentToProofread);
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
        const correctedText = response.text;
        if (isEditing) {
            setEditedContent(correctedText);
        } else {
            setGeneratedStory(correctedText);
            setOriginalStoryForTranslation(correctedText);
        }
    } catch (err) {
        console.error("Proofreading error:", err);
        setError("عذراً، حدث خطأ أثناء تدقيق النص.");
    } finally {
        setIsProofreading(false);
    }
  }, [generatedStory, isEditing, editedContent]);

  const handleSaveWorldBook = (data: WorldBookData) => {
    setWorldBookData(data);
    localStorage.setItem('worldBookData', JSON.stringify(data));
  }

  const handleGenerateTitleSuggestions = useCallback(async () => {
    if (!generatedStory) return;
    setIsSuggestingTitles(true);
    setTitleSuggestions([]);
    try {
      const { contents, config } = getTitleSuggestionsPrompt(generatedStory);
      const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents, config });
      const data = JSON.parse(response.text);
      setTitleSuggestions(data.titles);
    } catch (e) {
      console.error("Error suggesting titles", e);
      alert("عذراً، حدث خطأ أثناء اقتراح العناوين.");
    } finally {
      setIsSuggestingTitles(false);
    }
  }, [generatedStory]);
  
  if (showSplash) {
    return <SplashScreen onEnter={() => setShowSplash(false)} />;
  }
  
  const isArticleMode = mode.includes('article');

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        isMusicPlaying={isMusicPlaying} 
        onToggleMusic={toggleMusic}
        onThemeImageUpload={handleThemeImageUpload}
        isThemeLoading={isThemeLoading}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        onToggleDrawer={() => setIsDrawerOpen(prev => !prev)}
        onToggleWorldBook={() => setIsWorldBookOpen(true)}
        currentTrack={currentTrack}
        onTrackChange={setCurrentTrack}
      />
      <SavedWorksDrawer 
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          works={savedWorks}
          onLoadWork={handleLoadWork}
          onDeleteWork={handleDeleteWork}
      />
       <DramaticEffectsPanel
          isOpen={isEffectsPanelOpen}
          onClose={() => setIsEffectsPanelOpen(false)}
          effects={dramaticEffects}
          setEffects={setDramaticEffects}
        />
        <WorldBookModal
          isOpen={isWorldBookOpen}
          onClose={() => setIsWorldBookOpen(false)}
          worldBookData={worldBookData}
          onSave={handleSaveWorldBook}
          onGenerateDetail={getLoreDetailPrompt}
        />

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full relative">
          
          <div className="lg:col-span-3 content-entry-animation" style={{ animationDelay: '100ms' }}>
             <div className="p-1 rounded-lg bg-gradient-to-br from-[var(--color-border)] to-transparent">
                <StoryControls
                  mode={mode}
                  setMode={setMode}
                  contentType={contentType}
                  setContentType={setContentType}
                  // Story Props
                  prompt={prompt}
                  setPrompt={setPrompt}
                  genre={genre}
                  setGenre={setGenre}
                  style={style}
                  setStyle={setStyle}
                  storyLength={storyLength}
                  setStoryLength={setStoryLength}
                  originalStory={originalStory}
                  setOriginalStory={setOriginalStory}
                  rewriteStyle={rewriteStyle}
                  setRewriteStyle={setRewriteStyle}
                  rewriteLength={rewriteLength}
                  setRewriteLength={setRewriteLength}
                  storyToContinue={storyToContinue}
                  setStoryToContinue={setStoryToContinue}
                  continuationStyle={continuationStyle}
                  setContinuationStyle={setContinuationStyle}
                  continuationLength={continuationLength}
                  setContinuationLength={setContinuationLength}
                  // Article Props
                  articleTopic={articleTopic}
                  setArticleTopic={setArticleTopic}
                  articleTone={articleTone}
                  setArticleTone={setArticleTone}
                  articleLength={articleLength}
                  setArticleLength={setArticleLength}
                  originalArticle={originalArticle}
                  setOriginalArticle={setOriginalArticle}
                  articleRewriteStyle={articleRewriteStyle}
                  setArticleRewriteStyle={setArticleRewriteStyle}
                  // Common
                  onSubmit={handleSubmit}
                  isLoading={isLoading}
                  onNewWork={handleNewWork}
                  onToggleDramaticEffectsPanel={() => setIsEffectsPanelOpen(true)}
                />
              </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6 content-entry-animation" style={{ animationDelay: '200ms' }}>
            <div className="p-1 rounded-lg bg-gradient-to-b from-[var(--color-border)] to-transparent flex-grow flex flex-col">
                <StoryOutput
                  generatedTitle={generatedTitle}
                  generatedStory={generatedStory}
                  onTitleChange={setGeneratedTitle}
                  onSuggestTitles={handleGenerateTitleSuggestions}
                  titleSuggestions={titleSuggestions}
                  isSuggestingTitles={isSuggestingTitles}
                  onClearSuggestions={() => setTitleSuggestions([])}
                  isArticleMode={isArticleMode}
                  generatedImage={generatedImage}
                  isGeneratingImage={isGeneratingImage}
                  onGenerateImage={handleGenerateImage}
                  currentLang={currentLang}
                  isLoading={isLoading}
                  error={error}
                  onEvaluate={handleEvaluateStory}
                  evaluation={evaluation}
                  isEvaluating={isEvaluating}
                  evaluationError={evaluationError}
                  onRateStory={handleRateStory}
                  aiRating={aiRating}
                  isRating={isRating}
                  ratingError={ratingError}
                  communityRating={communityRating}
                  onCommunityRate={handleCommunityRate}
                  storyFont={storyFont}
                  onFontChange={setStoryFont}
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                  isThematicFontsEnabled={isThematicFontsEnabled}
                  onToggleThematicFonts={() => setIsThematicFontsEnabled(prev => !prev)}
                  onToggleInspirationHub={() => setShowInspirationHub(prev => !prev)}
                  onTranslate={handleTranslateStory}
                  onShareStory={handleShareStory}
                  onSaveWork={handleSaveWork}
                  isEditing={isEditing}
                  editedContent={editedContent}
                  setEditedContent={setEditedContent}
                  onEdit={handleEdit}
                  onSaveEdit={handleSaveEdit}
                  onCancelEdit={handleCancelEdit}
                  onProofread={handleProofread}
                  isProofreading={isProofreading}
                />
            </div>
            {chatSession && !isArticleMode && (
              <div className="p-1 rounded-lg bg-gradient-to-t from-[var(--color-border)] to-transparent">
                <ChatContainer
                  history={chatHistory}
                  onSendMessage={handleChatSubmit}
                  isLoading={isChatLoading}
                />
              </div>
            )}
          </div>
          
          <div className="lg:col-span-3 content-entry-animation" style={{ animationDelay: '300ms' }}>
             {generatedStory && (
               <div className="p-1 rounded-lg bg-gradient-to-bl from-[var(--color-border)] to-transparent">
                    <ContentSidebar 
                        contentType={contentType}
                        characters={characters}
                        headlines={headlines}
                        isAnalyzing={isAnalyzing}
                    />
                </div>
             )}
          </div>
          {showInspirationHub && !isArticleMode && (
              <InspirationHub 
                isOpen={showInspirationHub}
                onClose={() => setShowInspirationHub(false)}
                onGetInspiration={handleGetInspiration}
                inspiration={inspiration}
                isLoading={isInspirationLoading}
              />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;