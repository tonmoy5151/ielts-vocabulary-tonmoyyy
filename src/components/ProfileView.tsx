import React from 'react';
import { Award, Flame, Zap, BookOpen, Settings, Share2, LogOut } from 'lucide-react';
import { UserStats } from '../types';

interface ProfileViewProps {
  onBack: () => void;
  stats: UserStats;
}

const BADGE_DEFINITIONS = [
  { id: 'Beginner', name: 'Beginner', description: 'Learned 10 words', icon: <BookOpen className="w-6 h-6" /> },
  { id: 'Vocab Enthusiast', name: 'Vocab Enthusiast', description: 'Learned 50 words', icon: <Zap className="w-6 h-6" /> },
  { id: 'Dedicated Learner', name: 'Dedicated Learner', description: '7-day streak', icon: <Flame className="w-6 h-6" /> },
  { id: 'Point Master', name: 'Point Master', description: 'Earned 1000 points', icon: <Award className="w-6 h-6" /> },
];

export default function ProfileView({ stats }: ProfileViewProps) {
  return (
    <div className="space-y-8 pb-8">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center space-y-4 pt-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-violet-600 p-1 shadow-xl">
            <img 
              src="https://picsum.photos/seed/me/200/200" 
              className="w-full h-full rounded-[1.8rem] object-cover border-4 border-white" 
              alt="Profile" 
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl shadow-md border border-slate-100">
            <Settings className="w-4 h-4 text-slate-400" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800">IELTS Master</h2>
          <p className="text-slate-400 font-medium">tarikaziztonmoy@gmail.com</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Flame className="w-5 h-5 text-orange-500 fill-orange-500" />} 
          value={stats.streak.toString()} 
          label="Day Streak" 
          color="bg-orange-50"
        />
        <StatCard 
          icon={<Award className="w-5 h-5 text-indigo-500" />} 
          value={stats.points.toString()} 
          label="Total Points" 
          color="bg-indigo-50"
        />
        <StatCard 
          icon={<BookOpen className="w-5 h-5 text-blue-500" />} 
          value={stats.wordsLearned.toString()} 
          label="Words Learned" 
          color="bg-blue-50"
        />
        <StatCard 
          icon={<Zap className="w-5 h-5 text-amber-500" />} 
          value={stats.badges.length.toString()} 
          label="Badges Earned" 
          color="bg-amber-50"
        />
      </div>

      {/* Badges Section */}
      <section>
        <h3 className="font-bold text-lg mb-4">Achievements</h3>
        <div className="grid grid-cols-1 gap-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const isUnlocked = stats.badges.includes(badge.id);
            return (
              <div 
                key={badge.id}
                className={`flex items-center gap-4 p-4 rounded-2xl border ${isUnlocked ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60'}`}
              >
                <div className={`p-3 rounded-xl ${isUnlocked ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-400'}`}>
                  {badge.icon}
                </div>
                <div className="flex-1">
                  <h4 className={`font-bold text-sm ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>{badge.name}</h4>
                  <p className="text-xs text-slate-400">{badge.description}</p>
                </div>
                {isUnlocked && (
                  <div className="bg-emerald-100 text-emerald-600 px-2 py-1 rounded-lg text-[10px] font-black uppercase">
                    Unlocked
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-3">
            <Share2 className="w-5 h-5 text-slate-400" />
            <span>Share Progress</span>
          </div>
        </button>
        <button className="w-full flex items-center justify-between p-4 bg-white border border-rose-100 rounded-2xl font-bold text-rose-600 hover:bg-rose-50 transition-colors">
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5" />
            <span>Log Out</span>
          </div>
        </button>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label, color }: { icon: React.ReactNode, value: string, label: string, color: string }) {
  return (
    <div className={`${color} p-4 rounded-2xl border border-transparent`}>
      <div className="bg-white/50 p-2 rounded-lg w-fit mb-2">
        {icon}
      </div>
      <p className="text-2xl font-black text-slate-800">{value}</p>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
    </div>
  );
}
