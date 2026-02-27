import React, { useState } from 'react';
import { Search, Volume2, Book, ChevronRight } from 'lucide-react';
import { MISSPELLED_WORDS } from '../data/misspelledWords';
import { audioService } from '../services/audioService';

interface WordListViewProps {
  onBack: () => void;
}

export default function WordListView({ onBack }: WordListViewProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredWords = MISSPELLED_WORDS.filter(w => 
    w.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.meaningEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.meaningBn.includes(searchTerm)
  );

  return (
    <div className="space-y-6 pb-8 h-full flex flex-col">
      <div className="text-center space-y-2 py-4">
        <h2 className="text-3xl font-black text-slate-800">Word Bank</h2>
        <p className="text-slate-400 font-medium">Browse all 500+ IELTS words</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input 
          type="text"
          placeholder="Search words, meanings..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm"
        />
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {filteredWords.length > 0 ? (
          filteredWords.map((word, i) => (
            <div 
              key={i}
              className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold text-slate-800">{word.word}</h3>
                  <button 
                    onClick={() => audioService.speak(word.word)}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">#{i + 1}</span>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-slate-600 font-medium">{word.meaningEn}</p>
                <p className="text-sm text-indigo-600 font-bold">{word.meaningBn}</p>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-50">
                <p className="text-xs text-slate-400 italic leading-relaxed">"{word.example}"</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200">
            <Book className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No words found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
