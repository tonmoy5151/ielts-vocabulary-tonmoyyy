export type AppView = 'home' | 'flashcards' | 'synonyms' | 'quiz' | 'wordlist' | 'profile';

export interface UserStats {
  points: number;
  streak: number;
  lastPracticeDate: string | null;
  wordsLearned: number;
  badges: string[];
  customWords: MisspelledWord[];
}

export interface MisspelledWord {
  word: string;
  meaningEn: string;
  meaningBn: string;
  example: string;
}

export interface LeaderboardEntry {
  name: string;
  points: number;
  streak: number;
  avatar: string;
}
