import { useState, useEffect } from 'react';
import { VocabularyItem, Deck } from '../types';
import { 
  ArrowLeft, 
  ArrowRight, 
  RotateCcw, 
  BookOpen, 
  Landmark,
  Settings,
  Sliders,
  Layers,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import AudioPronounce from './AudioPronounce';
import { playClickSound } from '../utils/audioEffects';

interface FlashcardsStudyProps {
  decks: Deck[];
  onReviewCard: (id: string, successRating: 'hard' | 'good' | 'easy') => void;
  srsEasyMult: number;
  srsGoodMult: number;
  srsHardInterval: number;
  onUpdateSrsSettings: (easy: number, good: number, hard: number) => void;
  defaultDeckId?: string;
  soundEffectsEnabled?: boolean;
}

export default function FlashcardsStudy({ 
  decks, 
  onReviewCard,
  srsEasyMult,
  srsGoodMult,
  srsHardInterval,
  onUpdateSrsSettings,
  defaultDeckId = 'all',
  soundEffectsEnabled = true
}: FlashcardsStudyProps) {
  const [selectedDeckId, setSelectedDeckId] = useState<string>(defaultDeckId);
  const [sessionLimit, setSessionLimit] = useState<number | 'all'>(10);
  const [sessionItems, setSessionItems] = useState<VocabularyItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Total words across all decks helper
  const totalSavedWordsCount = decks.reduce((acc, d) => acc + d.items.length, 0);

  // Initialize flashcard study session
  const initSession = (deckId: string, limit: number | 'all') => {
    let availableItems: VocabularyItem[] = [];
    if (deckId === 'all') {
      availableItems = decks.flatMap(d => d.items);
    } else {
      availableItems = decks.find(d => d.id === deckId)?.items || [];
    }

    // Shuffle vocabulary items to optimize drill variety
    const shuffled = [...availableItems].sort(() => 0.5 - Math.random());

    // Slice based on session quant limits
    const finalItems = limit === 'all' ? shuffled : shuffled.slice(0, limit);

    setSessionItems(finalItems);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Run initialization when decks change (on initial load or empty changes), or when user changes dropdown parameters
  useEffect(() => {
    if (sessionItems.length === 0 && totalSavedWordsCount > 0) {
      initSession(selectedDeckId, sessionLimit);
    }
  }, [decks, totalSavedWordsCount]);

  const handleDeckChange = (deckId: string) => {
    setSelectedDeckId(deckId);
    initSession(deckId, sessionLimit);
  };

  const handleLimitChange = (limit: number | 'all') => {
    setSessionLimit(limit);
    initSession(selectedDeckId, limit);
  };

  const handleReshuffle = () => {
    initSession(selectedDeckId, sessionLimit);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % sessionItems.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + sessionItems.length) % sessionItems.length);
    }, 150);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    if (soundEffectsEnabled) {
      playClickSound();
    }
  };

  const handleRating = (rating: 'hard' | 'good' | 'easy') => {
    const currentItem = sessionItems[currentIndex];
    if (!currentItem) return;

    // Report active recall assessment up to parent system for interval scheduling & persistence
    onReviewCard(currentItem.id, rating);

    // Speed up responsive feedback: instantly update local card state so review intervals show correctly
    setSessionItems(prev => prev.map(item => {
      if (item.id === currentItem.id) {
        const nextInterval = rating === 'hard' 
          ? srsHardInterval 
          : (rating === 'good' ? Math.round(item.interval * srsGoodMult) : Math.round(item.interval * srsEasyMult));
        const nextStatus = rating === 'hard' ? 'Learning' : 'Mastered';
        return {
          ...item,
          status: nextStatus as any,
          interval: nextInterval
        };
      }
      return item;
    }));

    handleNext();
  };

  // Render state when no vocabulary terms exist in chosen filter
  if (totalSavedWordsCount === 0) {
    return (
      <div className="text-center py-16 bg-white/60 dark:bg-slate-900/40 border border-dashed border-gray-200 dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center space-y-4 shadow-xs">
        <Landmark className="w-12 h-12 text-gray-300 dark:text-slate-700 font-sans" />
        <h3 className="text-lg font-bold text-gray-750 dark:text-slate-200 font-sans">Your Library is Empty</h3>
        <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm px-4 font-sans leading-relaxed">
          Please explore the dictionary tab, find some useful words or phrases, and click "Save to Study Deck" to assemble your learning materials!
        </p>
      </div>
    );
  }

  const currentItem = sessionItems[currentIndex];

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-left">
      
      {/* SECTION 1: STUDY SESSION PLANNER & CONFIGURATOR (Deck & Size Selectory) */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200/60 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-500 shrink-0" />
            <h3 className="text-xs font-black uppercase text-gray-950 dark:text-slate-50 tracking-wider font-sans">
              Session Settings
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-gray-400 dark:text-slate-500">
            Total Available: {totalSavedWordsCount} Vocab Cards
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Deck selector */}
          <div className="space-y-1.5 md:col-span-5">
            <label className="text-[9px] uppercase font-black tracking-widest text-slate-400 block font-mono">
              🎯 Target Vocabulary Deck
            </label>
            <div className="relative">
              <select
                id="deck-selector-dropdown"
                value={selectedDeckId}
                onChange={(e) => handleDeckChange(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xl p-2.5 border border-slate-200 dark:border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/10 outline-hidden transition-all appearance-none cursor-pointer"
              >
                <option value="all">📦 All Decks ({totalSavedWordsCount} cards)</option>
                {decks.map(deck => (
                  <option key={deck.id} value={deck.id}>
                    📁 {deck.name} ({deck.items.length} cards)
                  </option>
                ))}
              </select>
              <span className="absolute right-3 top-3 pointer-events-none text-slate-400 text-[10px]">▼</span>
            </div>
          </div>

          {/* Quantity selector */}
          <div className="space-y-1.5 md:col-span-4">
            <label className="text-[9px] uppercase font-black tracking-widest text-slate-400 block font-mono">
              🔢 Session Card Count
            </label>
            <div className="grid grid-cols-5 gap-1 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              {[5, 10, 15, 25].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleLimitChange(num)}
                  className={`py-1.5 text-[10px] font-black font-sans rounded-lg cursor-pointer transition-all active:scale-95 text-center ${
                    sessionLimit === num
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleLimitChange('all')}
                className={`py-1.5 text-[10px] font-black font-sans rounded-lg cursor-pointer transition-all active:scale-95 text-center ${
                  sessionLimit === 'all'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                All
              </button>
            </div>
          </div>

          {/* Action trigger */}
          <div className="md:col-span-3">
            <button
              id="reshuffle-session-btn"
              type="button"
              onClick={handleReshuffle}
              className="w-full py-2.5 bg-slate-900 hover:bg-black dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-xl shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-97"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reshuffle</span>
            </button>
          </div>
        </div>
      </div>

      {sessionItems.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-slate-900/60 border border-gray-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center p-6 space-y-3">
          <Layers className="w-10 h-10 text-gray-300 dark:text-slate-600" />
          <p className="text-sm font-bold text-gray-700 dark:text-slate-300">No cards in selected deck limit</p>
          <p className="text-xs text-gray-400 dark:text-slate-400 max-w-xs text-center">
            This deck has no items yet. Try picking "All Decks" above or save new items inside your target deck.
          </p>
        </div>
      ) : (
        <>
          {/* Progress and SRS Settings Header panel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 px-1 gap-3 select-none">
            <div className="flex items-center gap-2">
              <span className="font-semibold px-2 py-1 bg-gray-100 dark:bg-slate-850 dark:text-slate-350 rounded-lg">
                CARD {currentIndex + 1} OF {sessionItems.length}
              </span>
              <span className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-lg font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                Active Practice
              </span>
            </div>

            <button
              id="toggle-srs-settings-btn"
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-3xs uppercase tracking-wider cursor-pointer transition-all active:scale-95 ${
                showSettings 
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm' 
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-gray-200/85 dark:border-slate-800 hover:border-amber-500 hover:text-amber-500 dark:hover:text-amber-400'
              }`}
            >
              <Settings className={`w-3.5 h-3.5 ${showSettings ? 'animate-spin' : ''}`} />
              <span>SRS Interval Settings</span>
            </button>
          </div>

          {/* Collapsible SRS Settings calibration */}
          {showSettings && (
            <div 
              id="srs-custom-settings-panel" 
              className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs space-y-5 animate-fade-in text-left"
            >
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-80 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <h4 className="text-xs font-black uppercase text-gray-950 dark:text-slate-50 tracking-wider font-sans">Spaced Repetition Spacing multipliers</h4>
                    <p className="text-[10px] text-gray-400 dark:text-slate-450 font-medium">Tweak review multipliers & interval scheduling behaviors dynamically.</p>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={() => onUpdateSrsSettings(2.5, 1.5, 1)}
                  className="px-2.5 py-1 bg-gray-50 hover:bg-gray-100 dark:bg-slate-950 dark:hover:bg-slate-850 text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-800 text-[9px] font-extrabold uppercase rounded-lg tracking-widest cursor-pointer hover:text-amber-600 dark:hover:text-amber-450 transition-colors"
                >
                  Reset Defaults
                </button>
               </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 dark:text-slate-500 block font-mono">
                    🟢 'Easy' Multiplier:
                  </label>
                  <div className="relative">
                    <input
                      id="srs-input-easy"
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="10.0"
                      value={srsEasyMult}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1.0;
                        onUpdateSrsSettings(val, srsGoodMult, srsHardInterval);
                      }}
                      className="w-full bg-slate-55 dark:bg-slate-950 text-xs font-bold text-slate-850 dark:text-slate-150 rounded-xl p-2.5 border border-slate-200 dark:border-slate-800 font-mono outline-hidden focus:border-amber-500 focus:ring-1 focus:ring-amber-500/10"
                    />
                    <span className="absolute right-3.5 top-2.5 text-[10px] font-black font-mono text-slate-400 select-none">x</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 dark:text-slate-500 block font-mono">
                    🟡 'Good' Multiplier:
                  </label>
                  <div className="relative">
                    <input
                      id="srs-input-good"
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="5.0"
                      value={srsGoodMult}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 1.0;
                        onUpdateSrsSettings(srsEasyMult, val, srsHardInterval);
                      }}
                      className="w-full bg-slate-55 dark:bg-slate-950 text-xs font-bold text-slate-850 dark:text-slate-150 rounded-xl p-2.5 border border-slate-200 dark:border-slate-800 font-mono outline-hidden focus:border-amber-500 focus:ring-1 focus:ring-amber-500/10"
                    />
                    <span className="absolute right-3.5 top-2.5 text-[10px] font-black font-mono text-slate-400 select-none">x</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 dark:text-slate-500 block font-mono">
                    🔴 'Hard' Reset (Days):
                  </label>
                  <div className="relative">
                    <input
                      id="srs-input-hard"
                      type="number"
                      step="1"
                      min="1"
                      max="30"
                      value={srsHardInterval}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10) || 1;
                        onUpdateSrsSettings(srsEasyMult, srsGoodMult, val);
                      }}
                      className="w-full bg-slate-55 dark:bg-slate-950 text-xs font-bold text-slate-850 dark:text-slate-150 rounded-xl p-2.5 border border-slate-200 dark:border-slate-800 font-mono outline-hidden focus:border-amber-500 focus:ring-1 focus:ring-amber-500/10"
                    />
                    <span className="absolute right-3.5 top-2.5 text-[10px] font-extrabold font-mono text-slate-400 select-none">days</span>
                  </div>
                </div>
              </div>

              {currentItem && (
                <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-550/15 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-amber-600 dark:text-amber-400 block font-mono">Active Card Simulation</span>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-50 font-sans">
                      Current interval: <span className="underline italic text-amber-600 dark:text-amber-400">"{currentItem.word}"</span> has {currentItem.interval} days spacing
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2.5 font-mono text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    <span className="px-2.5 py-1 bg-white dark:bg-slate-955 rounded-lg border border-gray-105 dark:border-slate-800 shadow-sm">
                      🔴 Reset ➔ <strong className="text-red-600 dark:text-red-400">{srsHardInterval}d</strong>
                    </span>
                    <span className="px-2.5 py-1 bg-white dark:bg-slate-955 rounded-lg border border-gray-105 dark:border-slate-800 shadow-sm">
                      🟡 Good ➔ <strong className="text-amber-600 dark:text-amber-400">{Math.round(currentItem.interval * srsGoodMult)}d</strong>
                    </span>
                    <span className="px-2.5 py-1 bg-white dark:bg-slate-955 rounded-lg border border-gray-105 dark:border-slate-800 shadow-sm">
                      🟢 Easy ➔ <strong className="text-emerald-600 dark:text-emerald-400">{Math.round(currentItem.interval * srsEasyMult)}d</strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Flashcard Component view */}
          {currentItem && (
            <div 
              id="flashcard-interactive-wrapper"
              onClick={handleFlip}
              className="relative h-96 w-full cursor-pointer group focus:outline-hidden"
              style={{ perspective: '1000px' }}
            >
              <div 
                className={`absolute inset-0 w-full h-full duration-500 ease-out transform-gpu rounded-3xl border border-gray-200 dark:border-slate-800 shadow-md ${
                  isFlipped ? 'rotate-y-180 bg-white dark:bg-slate-900' : 'bg-linear-to-b from-gray-55 to-white dark:from-slate-850 dark:to-slate-900'
                }`}
                style={{ 
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'none'
                }}
              >
                {/* FRONT SIGHT */}
                <div 
                  className="absolute inset-0 w-full h-full flex flex-col justify-between p-8 backface-hidden"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] tracking-widest font-extrabold uppercase bg-blue-100 text-blue-900 border border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-900 px-2.5 py-1 rounded-full">
                      {currentItem.status}
                    </span>
                    <AudioPronounce text={currentItem.word} size="lg" className="shadow-xs bg-white dark:bg-slate-800" targetLanguage={currentItem.details.targetLanguage || 'English'} />
                  </div>

                  <div className="text-center space-y-3">
                    <h1 className="text-4xl md:text-5xl font-black font-sans tracking-tight text-slate-900 dark:text-slate-50 select-all">
                      {currentItem.word}
                    </h1>
                    {currentItem.details.ipa && (
                      <p className="text-sm font-mono text-amber-550 dark:text-amber-400 tracking-wider font-semibold">
                        {currentItem.details.ipa}
                      </p>
                    )}
                  </div>

                  <div className="text-center text-xs text-slate-400 dark:text-slate-500 font-medium tracking-wide animate-pulse">
                    Click/Tap Card to Reveal Meaning & Examples
                  </div>
                </div>

                {/* BACK SIGHT */}
                <div 
                  className="absolute inset-0 w-full h-full flex flex-col justify-between p-6 md:p-8 backface-hidden overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl"
                  style={{ 
                    backfaceVisibility: 'hidden', 
                    transform: 'rotateY(180deg)' 
                  }}
                >
                  <div className="space-y-3 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-gray-300 dark:text-slate-500 uppercase tracking-widest">Meaning</span>
                      <span className="text-xs bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 font-bold px-2 py-0.5 rounded-lg select-none">
                        Flipped Side
                      </span>
                    </div>
                    
                    <h3 className="text-lg md:text-xl font-bold font-sans text-amber-950 dark:text-amber-400">
                      {currentItem.word}
                    </h3>
                    
                    <p className="text-sm leading-relaxed text-gray-700 dark:text-slate-200">
                      {currentItem.details.definition}
                    </p>
                  </div>

                  {currentItem.details.examples && currentItem.details.examples.length > 0 && (
                    <div className="mt-4 space-y-2 text-left">
                      <span className="text-xs font-black text-gray-350 dark:text-slate-500 uppercase tracking-widest block font-sans">Contextual Examples</span>
                      <div className="space-y-2.5">
                        {currentItem.details.examples.slice(0, 2).map((ex, index) => (
                          <div key={index} className="bg-gray-55 dark:bg-slate-800/40 border border-gray-105 dark:border-slate-800 p-3 rounded-xl">
                            <div className="flex justify-between items-start gap-2">
                              <p className="text-xs font-medium text-gray-800 dark:text-slate-100 leading-relaxed italic">
                                "{ex.english}"
                              </p>
                              <AudioPronounce text={ex.english} size="sm" rate={0.88} className="bg-white dark:bg-slate-800 shrink-0 shadow-sm" targetLanguage={currentItem.details.targetLanguage || 'English'} />
                            </div>
                            <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 mt-1 block">
                              Context: {ex.context}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 text-center text-[10px] text-gray-400 dark:text-slate-500 font-mono tracking-wide">
                    Click empty wrapper region to flip back
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ASSESSMENT GRADE / SELECTION BAR */}
          <div className="space-y-5">
            {isFlipped ? (
              <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-md space-y-3 animate-fade-in text-center">
                <p className="font-bold text-xs text-slate-350 uppercase tracking-wider">How well did you recall this expression?</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button
                    id="grade-hard"
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleRating('hard'); }}
                    className="py-3 bg-red-650/20 hover:bg-red-650 border border-red-500/35 text-red-100 hover:text-white rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95 text-center flex items-center justify-center gap-1 px-2"
                  >
                    🔴 Hard (Restart Spacing, {srsHardInterval}d)
                  </button>
                  <button
                    id="grade-good"
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleRating('good'); }}
                    className="py-3 bg-amber-600/20 hover:bg-amber-600 border border-amber-550/35 text-amber-100 hover:text-white rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95 text-center flex items-center justify-center gap-1 px-2"
                  >
                    🟡 Good ({srsGoodMult}x ➔ {Math.round(currentItem.interval * srsGoodMult)}d)
                  </button>
                  <button
                    id="grade-easy"
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleRating('easy'); }}
                    className="py-3 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/35 text-emerald-100 hover:text-white rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95 text-center flex items-center justify-center gap-1 px-2"
                  >
                    🟢 Easy ({srsEasyMult}x ➔ {Math.round(currentItem.interval * srsEasyMult)}d)
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-4">
                <button
                  id="prev-card"
                  onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                  className="p-3 bg-white dark:bg-slate-900 hover:bg-gray-55 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 rounded-full border border-gray-200 dark:border-slate-800 cursor-pointer active:scale-90 transition-all select-none shadow-xs"
                  title="Previous Card"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                
                <button
                  id="flip-card-btn"
                  onClick={(e) => { e.stopPropagation(); handleFlip(); }}
                  className="px-6 py-3 bg-gray-900 hover:bg-black dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-white text-sm font-bold rounded-xl cursor-pointer active:scale-95 transition-all select-none flex items-center gap-2 shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
                  Flip Card
                </button>

                <button
                  id="next-card"
                  onClick={(e) => { e.stopPropagation(); handleNext(); }}
                  className="p-3 bg-white dark:bg-slate-900 hover:bg-gray-55 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 rounded-full border border-gray-200 dark:border-slate-800 cursor-pointer active:scale-90 transition-all select-none shadow-xs"
                  title="Next Card"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
