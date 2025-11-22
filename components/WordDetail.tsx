import React from 'react';
import { VocabularyWord } from '../types';
import { X, BookOpen, Mic, Layers, Quote, Loader2 } from 'lucide-react';

interface WordDetailProps {
  word: VocabularyWord | null;
  isLoading?: boolean;
  onClose: () => void;
}

const WordDetail: React.FC<WordDetailProps> = ({ word, isLoading, onClose }) => {
  if (!word && !isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-500"
        onClick={onClose}
      />
      
      {/* Card */}
      <div className="pointer-events-auto w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-3xl shadow-2xl transform transition-all duration-500 animate-slide-up overflow-hidden relative z-10">
        
        {/* Decorative Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-2 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-70 blur-sm"></div>
        
        <div className="p-8 sm:p-10 max-h-[85vh] overflow-y-auto custom-scrollbar relative">
            
            <button 
                onClick={onClose} 
                className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors p-2 bg-white/5 hover:bg-white/10 rounded-full z-20"
            >
                <X size={24} />
            </button>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-6">
                    <Loader2 className="animate-spin text-purple-500" size={48} />
                    <p className="text-gray-400 font-display text-lg animate-pulse">Consulting the library...</p>
                </div>
            ) : word && (
                <>
                <div className="mb-8">
                    <h2 className="text-5xl sm:text-6xl font-display font-bold text-white tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">{word.word}</h2>
                    <p className="text-2xl text-purple-400/90 font-serif italic mb-5">{word.translation}</p>
                    
                    <div className="flex flex-wrap items-center gap-6 mb-2">
                        <div className="flex items-center gap-2 group cursor-pointer bg-white/5 pr-4 pl-2 py-1 rounded-xl hover:bg-white/10 transition-colors" onClick={() => {
                                const u = new SpeechSynthesisUtterance(word.word);
                                u.lang = 'en-US';
                                window.speechSynthesis.speak(u);
                            }}>
                            <div className="flex flex-col items-center mr-1">
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">US</span>
                                <Mic size={14} className="text-gray-500 group-hover:text-cyan-400 transition-colors" />
                            </div>
                            <span className="font-mono text-2xl text-cyan-300 group-hover:text-cyan-100 transition-colors">{word.pronunciationUs}</span>
                        </div>
                        
                        <div className="w-px h-10 bg-white/10 hidden sm:block"></div>
                        
                        <div className="flex items-center gap-2 group cursor-pointer bg-white/5 pr-4 pl-2 py-1 rounded-xl hover:bg-white/10 transition-colors" onClick={() => {
                                const u = new SpeechSynthesisUtterance(word.word);
                                u.lang = 'en-GB';
                                window.speechSynthesis.speak(u);
                            }}>
                             <div className="flex flex-col items-center mr-1">
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">UK</span>
                                <Mic size={14} className="text-gray-500 group-hover:text-pink-400 transition-colors" />
                            </div>
                            <span className="font-mono text-2xl text-pink-300 group-hover:text-pink-100 transition-colors">{word.pronunciationUk}</span>
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    {/* Definition */}
                    <div>
                        <h3 className="text-purple-400 text-sm uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
                            <BookOpen size={16} /> Definition
                        </h3>
                        <p className="text-2xl sm:text-3xl text-gray-100 leading-snug font-serif border-l-4 border-purple-500/50 pl-6">
                            {word.definition}
                        </p>
                    </div>

                    {/* Context in Story */}
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 text-white/5 group-hover:text-white/10 transition-colors">
                            <Quote size={80} />
                        </div>
                        <h3 className="text-gray-400 text-xs uppercase tracking-widest font-bold mb-3 relative z-10">
                            As used in the story
                        </h3>
                        <p className="text-xl text-gray-200 italic font-serif leading-relaxed relative z-10">
                            "{word.contextInStory}"
                        </p>
                    </div>

                    {/* Extra Application Scenarios */}
                    {word.extraExamples && word.extraExamples.length > 0 && (
                        <div>
                            <h3 className="text-emerald-400 text-sm uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
                                <Layers size={16} /> Context Variations
                            </h3>
                            <ul className="space-y-4">
                                {word.extraExamples.map((ex, idx) => (
                                    <li key={idx} className="flex items-start gap-4 text-gray-300 text-lg leading-relaxed p-3 rounded-xl hover:bg-white/5 transition-colors">
                                        <span className="mt-2 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] shrink-0"></span>
                                        <span>{ex}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default WordDetail;