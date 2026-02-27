import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, Volume2, ArrowRight, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { MISSPELLED_WORDS } from '../data/misspelledWords';
import { audioService } from '../services/audioService';

interface FlashcardViewProps {
  onBack: () => void;
  onComplete: (points: number) => void;
}

export default function FlashcardView({ onBack, onComplete }: FlashcardViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [shake, setShake] = useState(false);
  const [showWord, setShowWord] = useState(true);
  const [timer, setTimer] = useState(3);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentWord = MISSPELLED_WORDS[currentIndex];

  useEffect(() => {
    // Reset for new word
    setShowWord(true);
    setTimer(3);
    setIsFlipped(false);
    setIsCorrect(null);
    setUserInput('');
    
    // Speak the word initially
    audioService.speak(currentWord.word);

    const countdown = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          setShowWord(false);
          clearInterval(countdown);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [currentIndex]);

  useEffect(() => {
    if (!showWord && !isFlipped) {
      inputRef.current?.focus();
    }
  }, [showWord, isFlipped]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const correct = userInput.toLowerCase().trim() === currentWord.word.toLowerCase();
    setIsCorrect(correct);
    setIsFlipped(true);

    if (correct) {
      audioService.playCorrect();
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#4F46E5', '#10B981']
      });
      onComplete(10);
    } else {
      audioService.playIncorrect();
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleNext = () => {
    audioService.playClick();
    setCurrentIndex((prev) => (prev + 1) % MISSPELLED_WORDS.length);
  };

  const handleReplay = () => {
    audioService.playClick();
    audioService.speak(currentWord.word);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-md mx-auto space-y-8">
      <div className="w-full flex justify-between items-center px-4">
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Word {currentIndex + 1} / {MISSPELLED_WORDS.length}
        </span>
        <div className="h-2 w-32 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 transition-all duration-500" 
            style={{ width: `${((currentIndex + 1) / MISSPELLED_WORDS.length) * 100}%` }}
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
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100 border border-slate-100 p-8 flex flex-col items-center justify-center text-center">
            <AnimatePresence mode="wait">
              {showWord ? (
                <motion.div 
                  key="look"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.2 }}
                  className="space-y-6"
                >
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Memorize this word</p>
                  <h2 className="text-4xl font-black text-slate-800 tracking-tight">{currentWord.word}</h2>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-8 h-8 rounded-full border-2 border-indigo-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-indigo-600">{timer}</span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="write"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full space-y-8"
                >
                  <div className="flex flex-col items-center gap-4">
                    <button 
                      onClick={handleReplay}
                      className="bg-indigo-50 p-6 rounded-full hover:bg-indigo-100 transition-all group active:scale-90"
                    >
                      <Volume2 className="w-12 h-12 text-indigo-600 group-hover:scale-110 transition-transform" />
                    </button>
                    <div>
                      <h2 className="text-2xl font-black text-slate-800">Spell the word</h2>
                      <p className="text-slate-400 text-sm italic">Type what you heard</p>
                    </div>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="w-full space-y-4">
                    <motion.div animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}>
                      <input
                        ref={inputRef}
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type here..."
                        className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-6 py-4 text-center text-xl font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                      />
                    </motion.div>
                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
                    >
                      Check Spelling
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Back Side */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100 border border-slate-100 p-8 flex flex-col rotate-y-180">
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
              <div className={`p-4 rounded-full ${isCorrect ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                {isCorrect ? (
                  <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                ) : (
                  <XCircle className="w-12 h-12 text-rose-600" />
                )}
              </div>
              
              <div>
                <h3 className={`text-4xl font-black mb-1 ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {currentWord.word}
                </h3>
                <p className="text-slate-400 font-medium uppercase tracking-widest text-xs">Correct Spelling</p>
              </div>

              <div className="w-full space-y-4 text-left pt-6 border-t border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Meaning</p>
                  <p className="text-slate-800 font-semibold leading-tight">{currentWord.meaningEn}</p>
                  <p className="text-indigo-600 font-bold mt-1 text-lg">{currentWord.meaningBn}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Example</p>
                  <p className="text-slate-600 text-sm italic leading-relaxed">"{currentWord.example}"</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 mt-6 active:scale-95"
            >
              Next Word
              <ArrowRight className="w-5 h-5" />
            </button>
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
