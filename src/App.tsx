/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Flame, 
  BookOpen, 
  Zap, 
  User, 
  LayoutDashboard, 
  Award,
  ChevronLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppView, UserStats } from './types';
import Home from './components/Home';
import FlashcardView from './components/FlashcardView';
import SynonymView from './components/SynonymView';
import QuizView from './components/QuizView';
import WordListView from './components/WordListView';
import ProfileView from './components/ProfileView';

import { audioService } from './services/audioService';

const INITIAL_STATS: UserStats = {
  points: 0,
  streak: 0,
  lastPracticeDate: null,
  wordsLearned: 0,
  badges: [],
  customWords: []
};

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('ielts_vocab_stats');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...INITIAL_STATS, ...parsed };
    }
    return INITIAL_STATS;
  });

  useEffect(() => {
    localStorage.setItem('ielts_vocab_stats', JSON.stringify(stats));
  }, [stats]);

  const addCustomWords = (newWords: MisspelledWord[]) => {
    setStats(prev => ({
      ...prev,
      customWords: [...prev.customWords, ...newWords]
    }));
  };

  const clearCustomWords = () => {
    setStats(prev => ({
      ...prev,
      customWords: []
    }));
  };

  const updateStats = (points: number, wordLearned: boolean = false) => {
    setStats(prev => {
      const today = new Date().toISOString().split('T')[0];
      let newStreak = prev.streak;
      
      if (prev.lastPracticeDate !== today) {
        if (prev.lastPracticeDate === new Date(Date.now() - 86400000).toISOString().split('T')[0]) {
          newStreak += 1;
        } else if (!prev.lastPracticeDate) {
          newStreak = 1;
        } else {
          newStreak = 1;
        }
      }

      const newStats = {
        ...prev,
        points: prev.points + points,
        streak: newStreak,
        lastPracticeDate: today,
        wordsLearned: prev.wordsLearned + (wordLearned ? 1 : 0)
      };

      // Check for badges
      const newBadges = [...prev.badges];
      if (newStats.wordsLearned >= 10 && !newBadges.includes('Beginner')) newBadges.push('Beginner');
      if (newStats.wordsLearned >= 50 && !newBadges.includes('Vocab Enthusiast')) newBadges.push('Vocab Enthusiast');
      if (newStats.streak >= 7 && !newBadges.includes('Dedicated Learner')) newBadges.push('Dedicated Learner');
      if (newStats.points >= 1000 && !newBadges.includes('Point Master')) newBadges.push('Point Master');
      
      if (newBadges.length > prev.badges.length) {
        audioService.playLevelUp();
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      return { ...newStats, badges: newBadges };
    });
  };

  const renderView = () => {
    switch (view) {
      case 'home':
        return <Home setView={setView} stats={stats} />;
      case 'flashcards':
        return <FlashcardView onBack={() => setView('home')} onComplete={(p) => updateStats(p, true)} customWords={stats.customWords} />;
      case 'synonyms':
        return <SynonymView onBack={() => setView('home')} onComplete={(p) => updateStats(p, true)} />;
      case 'quiz':
        return <QuizView onBack={() => setView('home')} onComplete={(p) => updateStats(p)} customWords={stats.customWords} />;
      case 'wordlist':
        return <WordListView onBack={() => setView('home')} customWords={stats.customWords} onImport={addCustomWords} onClear={clearCustomWords} />;
      case 'profile':
        return <ProfileView onBack={() => setView('home')} stats={stats} />;
      default:
        return <Home setView={setView} stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {view !== 'home' && (
              <button 
                onClick={() => {
                  audioService.playClick();
                  setView('home');
                }}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              IELTS Master
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-sm font-semibold">
              <Flame className="w-4 h-4 fill-orange-600" />
              <span>{stats.streak}</span>
            </div>
            <div className="flex items-center gap-1 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-sm font-semibold">
              <Award className="w-4 h-4" />
              <span>{stats.points}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-slate-200 h-16 sticky bottom-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-full flex items-center justify-around">
          <NavButton 
            active={view === 'home'} 
            onClick={() => setView('home')} 
            icon={<LayoutDashboard className="w-6 h-6" />} 
            label="Home" 
          />
          <NavButton 
            active={view === 'flashcards' || view === 'synonyms' || view === 'quiz'} 
            onClick={() => setView('home')} 
            icon={<BookOpen className="w-6 h-6" />} 
            label="Learn" 
          />
          <NavButton 
            active={view === 'wordlist'} 
            onClick={() => setView('wordlist')} 
            icon={<Trophy className="w-6 h-6" />} 
            label="Words" 
          />
          <NavButton 
            active={view === 'profile'} 
            onClick={() => setView('profile')} 
            icon={<User className="w-6 h-6" />} 
            label="Profile" 
          />
        </div>
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={() => {
        audioService.playClick();
        onClick();
      }}
      className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
    >
      {icon}
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
    </button>
  );
}
