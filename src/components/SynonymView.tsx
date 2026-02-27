import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Sparkles, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SYNONYMS } from '../data/synonyms';
import { audioService } from '../services/audioService';

interface SynonymViewProps {
  onBack: () => void;
  onComplete: (points: number) => void;
}

export default function SynonymView({ onBack, onComplete }: SynonymViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [userSentence, setUserSentence] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; msg: string } | null>(null);
  
  const currentPair = SYNONYMS[currentIndex];

  const handleFlip = () => {
    audioService.playFlip();
    setIsFlipped(true);
  };

  const checkSentence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSentence.trim()) return;

    // Simple check: does it contain the advanced word?
    const containsWord = userSentence.toLowerCase().includes(currentPair.advanced.toLowerCase()) || 
                         userSentence.toLowerCase().includes(currentPair.common.toLowerCase());
    
    if (containsWord && userSentence.split(' ').length > 4) {
      audioService.playCorrect();
      setFeedback({ correct: true, msg: "Great job! That's a solid sentence." });
      confetti({
        particleCount: 30,
        spread: 40,
        origin: { y: 0.8 }
      });
      onComplete(15);
    } else {
      audioService.playIncorrect();
      setFeedback({ 
        correct: false, 
        msg: `Try to use "${currentPair.advanced}" in a longer sentence.` 
      });
    }
  };

  const handleNext = () => {
    audioService.playClick();
    setIsFlipped(false);
    setUserSentence('');
    setFeedback(null);
    setCurrentIndex((prev) => (prev + 1) % SYNONYMS.length);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-md mx-auto space-y-8">
      <div className="w-full flex justify-between items-center px-4">
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Synonym {currentIndex + 1} / {SYNONYMS.length}
        </span>
        <div className="h-2 w-32 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-amber-500 transition-all duration-500" 
            style={{ width: `${((currentIndex + 1) / SYNONYMS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="relative w-full aspect-[4/5] perspective-1000">
        <motion.div
          className="w-full h-full relative transition-all duration-500 preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Front Side */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-[2.5rem] shadow-2xl shadow-amber-100 border border-slate-100 p-8 flex flex-col items-center justify-center text-center">
            <div className="bg-amber-50 p-4 rounded-full mb-6">
              <Sparkles className="w-10 h-10 text-amber-500" />
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Common Word</p>
            <h2 className="text-5xl font-black text-slate-800 mb-8">{currentPair.common}</h2>
            
            <div className="w-full p-6 bg-slate-50 rounded-2xl border border-slate-100 mb-8">
              <p className="text-slate-500 text-sm italic">"How can we say this more professionally?"</p>
            </div>

            <button
              onClick={handleFlip}
              className="w-full bg-amber-500 text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-200 active:scale-95"
            >
              Reveal Synonym
            </button>
          </div>

          {/* Back Side */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-[2.5rem] shadow-2xl shadow-amber-100 border border-slate-100 p-6 flex flex-col rotate-y-180 overflow-y-auto">
            <div className="flex flex-col items-center text-center space-y-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 line-through text-lg">{currentPair.common}</span>
                <ArrowRight className="w-4 h-4 text-slate-300" />
                <span className="text-3xl font-black text-amber-600">{currentPair.advanced}</span>
              </div>
              <p className="text-indigo-600 font-bold text-xl">{currentPair.meaningBn}</p>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Example (EN)</p>
                <p className="text-slate-800 text-sm font-medium leading-relaxed">{currentPair.exampleEn}</p>
              </div>
              <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1">Example (BN)</p>
                <p className="text-indigo-900 text-sm font-medium leading-relaxed">{currentPair.exampleBn}</p>
              </div>
            </div>

            <div className="flex-1 border-t border-slate-100 pt-6">
              <p className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                <MessageSquare className="w-3 h-3" />
                Create your own sentence
              </p>
              <form onSubmit={checkSentence} className="space-y-3">
                <textarea
                  value={userSentence}
                  onChange={(e) => setUserSentence(e.target.value)}
                  placeholder={`Use "${currentPair.advanced}" in a sentence...`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500/10 transition-all outline-none resize-none h-20"
                />
                {feedback && (
                  <motion.p 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-xs font-bold ${feedback.correct ? 'text-emerald-600' : 'text-rose-600'}`}
                  >
                    {feedback.msg}
                  </motion.p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all active:scale-95"
                  >
                    Check
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="bg-amber-100 text-amber-700 px-4 py-3 rounded-xl font-bold text-sm hover:bg-amber-200 transition-all active:scale-95"
                  >
                    Next
                  </button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      </div>

      <button 
        onClick={onBack}
        className="text-slate-400 font-bold hover:text-slate-600 transition-colors flex items-center gap-2"
      >
        <RotateCcw className="w-4 h-4" />
        Quit Session
      </button>
    </div>
  );
}
