import React from 'react';
import { VocabularyWord } from '../types';
import { Volume2, BookOpen, Quote, Mic } from 'lucide-react';

interface SidebarHelperProps {
  word: VocabularyWord | null;
  isLoading?: boolean;
}

const SidebarHelper: React.FC<SidebarHelperProps> = ({ word, isLoading }) => {
  if (isLoading) {
    return (
        <div className="bg-[#0f0f11] border border-white/10 rounded-2xl p-6 shadow-2xl sticky top-24 animate-pulse">
            <div className="flex justify-between items-start mb-6">
                <div className="h-10 bg-white/10 rounded w-1/2"></div>
                <div className="h-10 w-10 bg-white/10 rounded-full"></div>
            </div>
            <div className="h-6 bg-white/5 rounded w-1/3 mb-4"></div>
            <div className="h-5 bg-white/5 rounded w-1/4 mb-8"></div>
            
            <div className="space-y-4">
                <div className="h-4 bg-white/5 rounded w-full"></div>
                <div className="h-4 bg-white/5 rounded w-5/6"></div>
                <div className="h-4 bg-white/5 rounded w-full"></div>
            </div>
             <div className="mt-8 pt-6 border-t border-white/5">
                <div className="h-20 bg-white/5 rounded w-full"></div>
             </div>
        </div>
    )
  }

  if (!word) {
    return (
      <div className="bg-[#0f0f11] border border-white/5 rounded-2xl p-8 text-center backdrop-blur-md sticky top-24 transition-all duration-500">
         <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5 shadow-inner">
            <BookOpen className="text-gray-600" size={24} />
         </div>
         <h3 className="text-white font-display font-medium text-lg mb-2 tracking-wide">Vocabulary Assistant</h3>
         <p className="text-gray-500 text-sm leading-relaxed">
            Click on <span className="text-gray-300 font-semibold">any word</span> in the story to view its pronunciation, translation, and definition here.
         </p>
      </div>
    );
  }

  return (
    <div className="bg-[#0f0f11] border border-white/10 rounded-2xl p-6 shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)] sticky top-24 animate-fade-in transition-all duration-300 group hover:border-purple-500/20">
       {/* Decorative gradient top */}
       <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-70"></div>
       
       <div className="mb-6 relative">
          <h2 className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mb-2 tracking-tight break-words">
            {word.word}
          </h2>
          
          <div className="text-2xl text-purple-400 font-serif italic mb-6">{word.translation}</div>
          
          <div className="flex flex-col gap-3 mb-6">
            <div className="flex items-center justify-between group/us bg-white/5 p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                onClick={() => {
                    const u = new SpeechSynthesisUtterance(word.word);
                    u.lang = 'en-US';
                    window.speechSynthesis.speak(u);
                }}
            >
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-gray-500 w-6 uppercase tracking-wider">US</span>
                    <span className="inline-block font-mono text-xl text-cyan-300">
                        {word.pronunciationUs}
                    </span>
                </div>
                <Volume2 size={16} className="text-gray-600 group-hover/us:text-cyan-400 transition-colors"/>
            </div>

            <div className="flex items-center justify-between group/uk bg-white/5 p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                onClick={() => {
                    const u = new SpeechSynthesisUtterance(word.word);
                    u.lang = 'en-GB';
                    window.speechSynthesis.speak(u);
                }}
            >
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-gray-500 w-6 uppercase tracking-wider">UK</span>
                    <span className="inline-block font-mono text-xl text-pink-300">
                        {word.pronunciationUk}
                    </span>
                </div>
                <Volume2 size={16} className="text-gray-600 group-hover/uk:text-pink-400 transition-colors"/>
            </div>
          </div>
       </div>

       <div className="space-y-5">
          <div>
             <h4 className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-2 flex items-center gap-2">
                Definition
             </h4>
             <p className="text-gray-200 text-base leading-relaxed font-serif border-l-2 border-purple-500/30 pl-4 py-1">
                {word.definition}
             </p>
          </div>
          
          <div className="pt-5 border-t border-white/5">
              <h4 className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-3 flex items-center gap-2">
                 <Quote size={10} /> Context
              </h4>
              <div className="bg-white/[0.02] p-4 rounded-xl border border-white/5">
                <p className="text-gray-400 text-sm italic font-serif leading-relaxed">
                    "{word.contextInStory}"
                </p>
              </div>
          </div>
       </div>
    </div>
  );
};

export default SidebarHelper;