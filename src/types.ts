export interface WordDetails {
  word: string;
  ipa: string;
  definition: string;
  synonyms: string[];
  examples: {
    english: string;
    context: string;
  }[];
  targetLanguage?: string;
  nativeLanguage?: string;
}

export type MasteryStatus = 'New' | 'Learning' | 'Mastered';

export interface VocabularyItem {
  id: string;
  word: string;
  details: WordDetails;
  status: MasteryStatus;
  addedAt: string;
  lastReviewedAt: string | null;
  interval: number; // in days for review tracking
  ease: number; // ease factor for simulated SRS
}

export interface Deck {
  id: string;
  name: string;
  items: VocabularyItem[];
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  wordId: string;
  type: 'definition' | 'synonym' | 'fill-blank';
}
