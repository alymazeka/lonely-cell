import type { PartialDeep } from 'type-fest';

export interface StoryLength {
  label: string;
  value: string;
}

export interface GenerateStoryParams {
  prompt: string;
  genre: string;
  style: string;
  length: StoryLength;
  worldBook: WorldBookData;
  dramaticEffects?: Partial<DramaticEffects>;
}

export interface RewriteStoryParams {
  originalStory: string;
  rewriteStyle: string;
  length?: string;
}

export interface ExtendStoryParams {
  storyToContinue: string;
  continuationStyle: string;
  continuationLength: string;
}

export interface GenerateArticleParams {
    topic: string;
    tone: string;
    length: string;
}

export interface RewriteArticleParams {
    originalArticle: string;
    rewriteStyle: string;
}

export type Mode = 'generate' | 'rewrite' | 'extend' | 'generate-article' | 'rewrite-article';

export interface Font {
  name: string;
  family: string;
}

export interface ThemeFont {
  keywords?: string[];
  isDialogue?: (paragraph: string) => boolean;
  fontFamily: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type InspirationType = 'plotTwist' | 'character' | 'setting' | 'dialogue' | 'name';

export interface AIRating {
  plot: number;
  character: number;
  originality: number;
  style: number;
  justification: string;
}

export interface CommunityRating {
  totalScore: number;
  voteCount: number;
}

export interface SavedWork {
  id: string;
  title: string;
  content: string;
  type: 'story' | 'article';
  createdAt: string; // ISO string
  fontSize?: number;
}

export interface Character {
  name: string;
  role: string;
  age: string;
  description: string;
}

export interface Headline {
  title: string;
  summary: string;
}

export interface MusicTrack {
  name: string;
  url: string;
}

export interface LoreItem {
  id: string;
  name: string;
  description: string;
}

export interface WorldBookData {
  characters: LoreItem[];
  places: LoreItem[];
  items: LoreItem[];
}


export interface DramaticEffects {
  textual_shortLongSentences: boolean;
  textual_rhetoricalQuestions: boolean;
  textual_dramaticRepetition: boolean;
  textual_emotionalSimiles: boolean;
  textual_affectingMetonymy: boolean;
  textual_innovativeMetaphors: boolean;
  textual_flashback: boolean;
  textual_foreshadowing: boolean;
  textual_streamOfConsciousness: boolean;
  visual_coldColors: boolean;
  visual_warmColors: boolean;
  visual_sharpContrasts: boolean;
  visual_gradualFade: boolean;
  visual_whiteSpace: boolean;
  visual_mysteriousTitles: boolean;
  visual_brokenClocks: boolean;
  visual_closedDoors: boolean;
  visual_rain: boolean;
  auditory_sadPiano: boolean;
  auditory_acceleratedRhythms: boolean;
  auditory_dramaticSilence: boolean;
  auditory_heartbeats: boolean;
  auditory_rainSounds: boolean;
  auditory_echoes: boolean;
  character_emotionMap: boolean;
  character_transformation: boolean;
  character_internalConflict: boolean;
  character_conciseDialogue: boolean;
  character_deepDialogue: boolean;
  character_meaningfulSilence: boolean;
  climax_gradualBuildup: boolean;
  climax_subtleHints: boolean;
  climax_silenceBeforeStorm: boolean;
  climax_unexpectedTurns: boolean;
  climax_lateRevelation: boolean;
  climax_appearanceVsReality: boolean;
  psychological_childhoodMemories: boolean;
  psychological_scentAndEmotion: boolean;
  psychological_memorablePlaces: boolean;
  psychological_readerFeelsCharacter: boolean;
  psychological_emotionalPronouns: boolean;
  psychological_deepSensoryDescription: boolean;
  conclusion_openEnding: boolean;
  conclusion_circularEnding: boolean;
  conclusion_transformativeEnding: boolean;
  conclusion_memorableLastSentences: boolean;
  conclusion_subtleLessons: boolean;
  conclusion_thoughtProvokingQuestions: boolean;
  special_roleReversal: boolean;
  special_hiddenAspects: boolean;
  special_weaknessToStrength: boolean;
  special_textureDescription: boolean;
  special_scentDescription: boolean;
  special_soundDescription: boolean;
}