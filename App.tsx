import React, { useState, useRef } from 'react';
import { generateStoryContent, lookupWordDetails } from './services/geminiService';
import { DifficultyLevel, StoryData, VocabularyWord } from './types';
import LevelSelector from './components/LevelSelector';
import WordDetail from './components/WordDetail';
import SidebarHelper from './components/SidebarHelper';
import { Sparkles, Search, ArrowRight, RefreshCw, BookOpenCheck } from 'lucide-react';

const PRESET_TOPICS = [
  "The future of artificial intelligence",
  "A mysterious encounter in a cafe",
  "The benefits of meditation",
  "Global economic trends",
  "A historic travel adventure",
  "Culinary traditions around the world"
];

function App() {
  // State
  const [level, setLevel] = useState<DifficultyLevel>(DifficultyLevel.Intermediate);
  const [customTopic, setCustomTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  
  const [selectedWord, setSelectedWord] = useState<VocabularyWord | null>(null);
  const [isLookupLoading, setIsLookupLoading] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Refs
  const storyEndRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (topicOverride?: string) => {
    const topicToUse = topicOverride || customTopic;
    if (!topicToUse) return;

    setLoading(true);
    setError(null);
    setStoryData(null);
    setImageUrl(null);
    setSelectedWord(null);
    setIsLookupLoading(false);
    
    try {
      // 1. Generate Illustration URL (Async but doesn't block API call immediately)
      // Using pollinations.ai for a free, high-quality generative image based on the prompt
      const encodedTopic = encodeURIComponent(topicToUse + " cinematic lighting, highly detailed, 4k, illustration style, dark mood");
      const generatedImageUrl = `https://image.pollinations.ai/prompt/${encodedTopic}?width=1280&height=720&nologo=true`;
      setImageUrl(generatedImageUrl);

      // 2. Generate Text Content
      const data = await generateStoryContent(level, topicToUse);
      setStoryData(data);
      
      // Add delay to smooth transition
      setTimeout(() => {
          storyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setError(err.message || "Failed to generate content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleWordClick = async (cleanWord: string) => {
    if (!storyData || !cleanWord || cleanWord.length <= 1) return;

    // 1. Check if it's already in the vocabulary list
    const preLoaded = storyData.vocabulary.find(v => v.word.toLowerCase() === cleanWord.toLowerCase());
    if (preLoaded) {
        setSelectedWord(preLoaded);
        setIsLookupLoading(false);
        return;
    }

    // 2. If not, fetch details on the fly
    setIsLookupLoading(true);
    // Use a placeholder title in Sidebar while loading, handled by isLookupLoading prop
    
    try {
        const details = await lookupWordDetails(cleanWord, storyData.content);
        setSelectedWord(details);
    } catch (err) {
        console.error("Failed to lookup word", err);
    } finally {
        setIsLookupLoading(false);
    }
  };

  // Helper to render story with clickable words
  const renderStoryContent = () => {
    if (!storyData) return null;

    let content = storyData.content;
    const keyVocabulary = storyData.vocabulary;
    
    // Split by spaces but preserve them for spacing
    const tokens = content.split(/(\s+)/);
    
    return (
      <div className="font-serif text-xl sm:text-2xl leading-loose text-gray-300 space-y-8 select-none">
        <p>
          {tokens.map((token, index) => {
             // Clean the token to find the core word (remove punctuation)
             const cleanToken = token.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "");
             const isWord = cleanToken.trim().length > 0;
             
             // Check if this is a key vocabulary word
             const isKeyVocab = keyVocabulary.some(v => {
                 const vWord = v.word.toLowerCase();
                 const cToken = cleanToken.toLowerCase();
                 return cToken === vWord || cToken === vWord + 's' || cToken === vWord + 'ed' || cToken === vWord + 'ing' || cToken === vWord + 'd';
             });

             const isSelected = selectedWord?.word.toLowerCase() === cleanToken.toLowerCase();

             if (isWord) {
                 return (
                     <span 
                        key={index}
                        onClick={() => handleWordClick(cleanToken)}
                        className={`
                            cursor-pointer rounded transition-all duration-200 inline-block
                            ${isKeyVocab 
                                ? `font-semibold border-b-2 ${isSelected ? 'text-white bg-purple-500/30 border-purple-400' : 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 border-blue-500/30 hover:text-white hover:bg-blue-600/20'}`
                                : `hover:text-white hover:bg-white/10 ${isSelected ? 'text-white bg-white/10' : ''}`
                            }
                        `}
                     >
                         {token}
                     </span>
                 );
             }
             // Punctuation or whitespace
             return <span key={index}>{token}</span>;
          })}
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-primary selection:bg-accent/30 selection:text-white flex flex-col font-sans">
      
      {/* Header */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <BookOpenCheck size={20} className="text-white" />
                </div>
                <h1 className="font-display font-bold tracking-tight text-white text-xl sm:text-2xl">Context<span className="text-purple-400">Vocab</span></h1>
            </div>
            <div className="flex items-center gap-4">
                <span className="px-3 py-1 rounded-full bg-white/5 text-xs font-medium text-gray-400 border border-white/5 hidden sm:block">
                    Gemini 2.5 Flash
                </span>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full py-12 flex flex-col">
        
        {/* Input Section */}
        <div className={`transition-all duration-700 ease-in-out ${storyData ? 'mb-12' : 'flex-1 flex flex-col justify-center'}`}>
            
            <div className={`text-center mb-12 transition-all duration-500 ${storyData ? 'hidden' : 'scale-100'}`}>
                <h2 className="text-5xl sm:text-6xl font-display font-bold text-white mb-6 tracking-tight leading-tight">
                    Master words through <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 animate-gradient-x">storytelling</span>.
                </h2>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
                    Immerse yourself in AI-crafted narratives tailored to your level. 
                    Context is the key to retention.
                </p>
            </div>

            {!storyData && <LevelSelector selectedLevel={level} onSelect={setLevel} />}

            <div className={`w-full max-w-2xl mx-auto space-y-6 ${storyData ? 'transform scale-90 origin-top' : ''}`}>
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative flex bg-surface rounded-2xl border border-white/10 focus-within:border-purple-500/50 shadow-2xl overflow-hidden">
                        <div className="pl-6 pr-4 py-5 flex items-center justify-center text-gray-500">
                            <Search size={24} />
                        </div>
                        <input 
                            type="text" 
                            value={customTopic}
                            onChange={(e) => setCustomTopic(e.target.value)}
                            placeholder="Enter a topic (e.g. 'Cyberpunk city', 'Coffee history')" 
                            className="w-full bg-transparent text-white text-lg px-2 py-5 outline-none placeholder-gray-600 font-medium"
                            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                        />
                        <button 
                            onClick={() => handleGenerate()}
                            disabled={loading || (!customTopic && !storyData)} 
                            className="m-2 px-6 py-3 bg-white text-black rounded-xl font-bold hover:bg-purple-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                        >
                            {loading ? <RefreshCw className="animate-spin" size={20}/> : <ArrowRight size={20}/>}
                        </button>
                    </div>
                </div>

                {/* Presets */}
                {!storyData && (
                    <div className="flex flex-wrap gap-3 justify-center mt-8 opacity-0 animate-fade-in" style={{animationDelay: '0.2s'}}>
                        {PRESET_TOPICS.map((topic, idx) => (
                            <button 
                                key={topic}
                                onClick={() => handleGenerate(topic)}
                                className="text-sm bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 px-4 py-2.5 rounded-full transition-all text-gray-400 hover:text-purple-200 hover:-translate-y-0.5"
                            >
                                {topic}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            
            {error && (
                <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-center text-base backdrop-blur-sm max-w-2xl mx-auto">
                    {error}
                </div>
            )}
        </div>

        {/* Story View */}
        {storyData && (
            <div ref={storyEndRef} className="animate-slide-up pb-24">
                
                {/* 2-Column Layout for Desktop */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* Main Content Column */}
                    <div className="lg:col-span-8 space-y-12">
                        <div className="relative">
                            {/* Illustration Banner */}
                            {imageUrl && (
                                <div className="w-full aspect-[21/9] rounded-3xl overflow-hidden mb-10 border border-white/10 shadow-2xl relative group">
                                    <img 
                                        src={imageUrl} 
                                        alt="Story illustration" 
                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-90 group-hover:opacity-100"
                                        onLoad={(e) => e.currentTarget.style.opacity = '1'}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90"></div>
                                    <div className="absolute bottom-0 left-0 p-8 sm:p-12 w-full">
                                        <h3 className="text-3xl sm:text-5xl text-white font-display font-bold leading-tight drop-shadow-xl">{storyData.title}</h3>
                                        <div className="flex flex-wrap items-center gap-3 mt-4">
                                            <span className="text-xs sm:text-sm font-bold tracking-wide text-black bg-cyan-400 px-3 py-1 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                                                {storyData.vocabulary.length} Key Words
                                            </span>
                                            <span className="text-xs sm:text-sm text-gray-300 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                                                {level.split(' ')[0]}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            <div className="prose prose-invert prose-xl max-w-none px-2 sm:px-4">
                                {renderStoryContent()}
                            </div>
                        </div>

                         {/* Vocabulary Grid (Bottom - Mobile/Tablet mainly, but kept for overview) */}
                         <div className="bg-surface/50 rounded-3xl p-6 sm:p-8 border border-white/5 backdrop-blur-sm mt-12">
                             <div className="flex items-center justify-between mb-8">
                                <h4 className="text-xl font-display font-semibold text-white flex items-center gap-3">
                                    <Sparkles size={24} className="text-amber-400 fill-amber-400/20"/> 
                                    Vocabulary Overview
                                </h4>
                             </div>
                             
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                 {storyData.vocabulary.map((word, i) => (
                                     <button 
                                        key={i}
                                        onClick={() => {
                                            setSelectedWord(word);
                                            // Scroll to top of sticky sidebar if needed, but not necessary with sticky
                                        }}
                                        className={`text-left border p-5 rounded-2xl transition-all group hover:-translate-y-1 hover:shadow-xl
                                            ${selectedWord?.word === word.word 
                                                ? 'bg-purple-900/20 border-purple-500/50' 
                                                : 'bg-black/40 border-white/10 hover:bg-white/5 hover:border-purple-500/30'
                                            }`}
                                     >
                                         <div className="flex justify-between items-start mb-2">
                                            <div className="font-display font-bold text-lg text-white group-hover:text-cyan-300 transition-colors">{word.word}</div>
                                            <div className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded">{word.pronunciationUs}</div>
                                         </div>
                                         <div className="text-sm text-purple-400/90 font-medium mb-1">{word.translation}</div>
                                         <div className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{word.definition}</div>
                                     </button>
                                 ))}
                             </div>
                        </div>
                    </div>

                    {/* Right Sidebar - Desktop Only */}
                    <div className="hidden lg:block lg:col-span-4 relative">
                        <SidebarHelper word={selectedWord} isLoading={isLookupLoading} />
                    </div>

                </div>
            </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 text-center">
        <div className="text-gray-600 text-sm font-medium">
            Powered by <span className="text-gray-400">Gemini 2.5</span> • Designed for Contextual Learning
        </div>
      </footer>

      {/* Mobile Modal (Only visible < lg breakpoint) */}
      <div className="lg:hidden">
          <WordDetail word={selectedWord} isLoading={isLookupLoading} onClose={() => setSelectedWord(null)} />
      </div>
      
    </div>
  );
}

export default App;