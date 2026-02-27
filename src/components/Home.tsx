import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Zap, Award, Flame, PlayCircle } from 'lucide-react';
import { AppView, UserStats } from '../types';
import { audioService } from '../services/audioService';

interface HomeProps {
  setView: (view: AppView) => void;
  stats: UserStats;
}

export default function Home({ setView, stats }: HomeProps) {
  const progress = Math.min((stats.wordsLearned / 500) * 100, 100);

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Section */}
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold mb-1">Welcome back!</h2>
            <p className="text-indigo-100 text-sm">Ready to master some IELTS vocab?</p>
          </div>
          <div className="bg-white/20 p-2 rounded-2xl backdrop-blur-md">
            <Flame className="w-6 h-6 text-orange-300 fill-orange-300" />
          </div>
        </div>

        <div className="mt-8">
          <div className="flex justify-between text-sm mb-2 font-medium">
            <span>Overall Progress</span>
            <span>{stats.wordsLearned} / 500 words</span>
          </div>
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"
            />
          </div>
        </div>
      </section>

      {/* Main Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ActionButton 
          onClick={() => setView('flashcards')}
          icon={<BookOpen className="w-8 h-8 text-blue-500" />}
          title="Spelling Practice"
          description="Master the 500 most misspelled words."
          color="bg-blue-50"
        />
        <ActionButton 
          onClick={() => setView('synonyms')}
          icon={<Zap className="w-8 h-8 text-amber-500" />}
          title="Advanced Synonyms"
          description="Learn Band 8-9 synonyms for common words."
          color="bg-amber-50"
        />
        <ActionButton 
          onClick={() => setView('wordlist')}
          icon={<Award className="w-8 h-8 text-indigo-500" />}
          title="Word Bank"
          description="Browse all 500+ IELTS words and meanings."
          color="bg-indigo-50"
        />
        <ActionButton 
          onClick={() => setView('quiz')}
          icon={<PlayCircle className="w-8 h-8 text-rose-500" />}
          title="Rapid Quiz"
          description="Test your speed and accuracy."
          color="bg-rose-50"
        />
      </div>

      {/* Daily Challenge */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-rose-100 p-2 rounded-xl">
              <PlayCircle className="w-6 h-6 text-rose-600" />
            </div>
            <h3 className="font-bold text-lg">Daily Challenge</h3>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rapid Fire</span>
        </div>
        <p className="text-slate-600 text-sm mb-6">
          Test your knowledge with a 15-second rapid-fire quiz. Earn double points today!
        </p>
        <button 
          onClick={() => {
            audioService.playClick();
            setView('quiz');
          }}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
        >
          Start Quiz
        </button>
      </section>

      {/* Recent Achievements */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Your Badges</h3>
          <button onClick={() => setView('profile')} className="text-sm font-semibold text-indigo-600">View All</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {stats.badges.length > 0 ? (
            stats.badges.map((badge, i) => (
              <div key={i} className="flex-shrink-0 bg-white border border-slate-100 p-4 rounded-2xl flex flex-col items-center gap-2 w-32 shadow-sm">
                <div className="bg-indigo-50 p-3 rounded-full">
                  <Award className="w-6 h-6 text-indigo-600" />
                </div>
                <span className="text-[10px] font-bold text-center uppercase tracking-tight text-slate-600">{badge}</span>
              </div>
            ))
          ) : (
            <div className="w-full py-8 text-center bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-sm italic">
              Complete challenges to earn badges!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ActionButton({ onClick, icon, title, description, color }: { onClick: () => void, icon: React.ReactNode, title: string, description: string, color: string }) {
  return (
    <button 
      onClick={() => {
        audioService.playClick();
        onClick();
      }}
      className={`${color} p-6 rounded-3xl text-left transition-all hover:shadow-md active:scale-95 group border border-transparent hover:border-slate-200`}
    >
      <div className="bg-white p-3 rounded-2xl w-fit mb-4 shadow-sm group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h4 className="font-bold text-lg mb-1">{title}</h4>
      <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
    </button>
  );
}
