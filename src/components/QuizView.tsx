import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, CheckCircle2, XCircle, Trophy, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SYNONYMS } from '../data/synonyms';
import { MISSPELLED_WORDS } from '../data/misspelledWords';
import { audioService } from '../services/audioService';

interface QuizViewProps {
  onBack: () => void;
  onComplete: (points: number) => void;
}

interface Question {
  text: string;
  options: string[];
  correct: number;
  type: 'synonym' | 'spelling';
}

export default function QuizView({ onBack, onComplete }: QuizViewProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const generateQuestions = useCallback(() => {
    const allQuestions: Question[] = [];
    
    // Mix synonyms and spelling
    const synonymPool = [...SYNONYMS].sort(() => 0.5 - Math.random()).slice(0, 5);
    const spellingPool = [...MISSPELLED_WORDS].sort(() => 0.5 - Math.random()).slice(0, 5);

    synonymPool.forEach(pair => {
      const options = [pair.advanced];
      while (options.length < 4) {
        const random = SYNONYMS[Math.floor(Math.random() * SYNONYMS.length)].advanced;
        if (!options.includes(random)) options.push(random);
      }
      const shuffled = options.sort(() => 0.5 - Math.random());
      allQuestions.push({
        text: `What is an advanced synonym for "${pair.common}"?`,
        options: shuffled,
        correct: shuffled.indexOf(pair.advanced),
        type: 'synonym'
      });
    });

    spellingPool.forEach(wordObj => {
      const options = [wordObj.word];
      // Create fake spellings
      const fake1 = wordObj.word.replace('m', 'mm').replace('c', 'cc');
      const fake2 = wordObj.word.replace('e', 'ee').replace('i', 'ie');
      const fake3 = wordObj.word.slice(0, -1) + (wordObj.word.endsWith('e') ? '' : 'e');
      
      const fakeOptions = [fake1, fake2, fake3].filter(f => f !== wordObj.word);
      options.push(...fakeOptions);
      while (options.length < 4) {
        options.push(MISSPELLED_WORDS[Math.floor(Math.random() * MISSPELLED_WORDS.length)].word);
      }
      
      const shuffled = options.sort(() => 0.5 - Math.random());
      allQuestions.push({
        text: `Which is the correct spelling?`,
        options: shuffled,
        correct: shuffled.indexOf(wordObj.word),
        type: 'spelling'
      });
    });

    setQuestions(allQuestions.sort(() => 0.5 - Math.random()));
  }, []);

  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);

  useEffect(() => {
    if (isFinished || selectedOption !== null) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSelect(-1); // Time out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentIndex, isFinished, selectedOption]);

  const handleSelect = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);

    if (index === questions[currentIndex].correct) {
      audioService.playCorrect();
      setScore(prev => prev + 1);
    } else {
      audioService.playIncorrect();
    }

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
        setTimeLeft(15);
      } else {
        audioService.playLevelUp();
        setIsFinished(true);
        const finalPoints = score * 20;
        onComplete(finalPoints);
        if (score > 7) {
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      }
    }, 1500);
  };

  if (questions.length === 0) return null;

  if (isFinished) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white p-12 rounded-[3rem] shadow-2xl shadow-indigo-100 border border-slate-100 w-full max-w-md"
        >
          <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-12 h-12 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-2">Quiz Completed!</h2>
          <p className="text-slate-400 font-medium mb-8">You scored {score} out of {questions.length}</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-50 p-4 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Accuracy</p>
              <p className="text-xl font-black text-slate-800">{(score / questions.length * 100).toFixed(0)}%</p>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl">
              <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1">Points Earned</p>
              <p className="text-xl font-black text-indigo-600">+{score * 20}</p>
            </div>
          </div>

          <button
            onClick={onBack}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-95"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="h-full flex flex-col max-w-md mx-auto space-y-8 py-8">
      <div className="flex justify-between items-center px-2">
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100">
          <Timer className={`w-5 h-5 ${timeLeft < 5 ? 'text-rose-500 animate-pulse' : 'text-indigo-600'}`} />
          <span className={`font-black tabular-nums ${timeLeft < 5 ? 'text-rose-500' : 'text-slate-700'}`}>
            0:{timeLeft.toString().padStart(2, '0')}
          </span>
        </div>
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Q {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: '100%' }}
          animate={{ width: `${(timeLeft / 15) * 100}%` }}
          transition={{ duration: 1, ease: 'linear' }}
          className={`h-full ${timeLeft < 5 ? 'bg-rose-500' : 'bg-indigo-600'}`}
        />
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-8">
        <h2 className="text-2xl font-black text-slate-800 text-center leading-tight">
          {currentQ.text}
        </h2>

        <div className="grid grid-cols-1 gap-3">
          {currentQ.options.map((option, i) => {
            const isSelected = selectedOption === i;
            const isCorrect = currentQ.correct === i;
            const showResult = selectedOption !== null;

            let bgColor = 'bg-white';
            let borderColor = 'border-slate-200';
            let textColor = 'text-slate-700';

            if (showResult) {
              if (isCorrect) {
                bgColor = 'bg-emerald-50';
                borderColor = 'border-emerald-500';
                textColor = 'text-emerald-700';
              } else if (isSelected) {
                bgColor = 'bg-rose-50';
                borderColor = 'border-rose-500';
                textColor = 'text-rose-700';
              } else {
                bgColor = 'bg-slate-50';
                borderColor = 'border-slate-100';
                textColor = 'text-slate-400';
              }
            }

            return (
              <motion.button
                key={i}
                whileHover={!showResult ? { scale: 1.02, x: 5 } : {}}
                whileTap={!showResult ? { scale: 0.98 } : {}}
                onClick={() => handleSelect(i)}
                disabled={showResult}
                className={`w-full p-5 rounded-2xl border-2 ${bgColor} ${borderColor} ${textColor} font-bold text-lg text-left transition-all flex justify-between items-center shadow-sm`}
              >
                <span>{option}</span>
                {showResult && isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                {showResult && isSelected && !isCorrect && <XCircle className="w-6 h-6 text-rose-500" />}
              </motion.button>
            );
          })}
        </div>
      </div>

      <button 
        onClick={onBack}
        className="text-slate-400 font-bold hover:text-slate-600 transition-colors flex items-center justify-center gap-2"
      >
        <RotateCcw className="w-4 h-4" />
        End Quiz
      </button>
    </div>
  );
}
