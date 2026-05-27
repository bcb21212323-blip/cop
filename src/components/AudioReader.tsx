import React, { useState, useEffect, useRef } from 'react';
import { WordDetails, Deck } from '../types';
import { 
  Upload, 
  Volume2, 
  Volume1, 
  Sparkles, 
  Play, 
  Pause, 
  Plus, 
  Check, 
  BookOpen, 
  AlertCircle, 
  RefreshCw, 
  Search,
  ChevronRight,
  Maximize2,
  FileAudio,
  ListRestart,
  Music,
  Speech,
  SkipForward,
  Bookmark
} from 'lucide-react';
import AudioPronounce from './AudioPronounce';

interface AudioWord {
  word: string;
  start: number; // in seconds
  end: number;   // in seconds
}

interface AudioReaderProps {
  decks: Deck[];
  onAddItemToDeck: (deckId: string, wordDetails: WordDetails) => void;
  onCreateDeckAndAddItem: (deckName: string, wordDetails: WordDetails) => void;
  targetLanguage?: string;
  nativeLanguage?: string;
}

const LANGUAGE_CODES: Record<string, string> = {
  "English": "en-US",
  "Spanish": "es-ES",
  "French": "fr-FR",
  "German": "de-DE",
  "Italian": "it-IT",
  "Portuguese": "pt-PT",
  "Chinese": "zh-CN",
  "Japanese": "ja-JP",
  "Korean": "ko-KR",
  "Russian": "ru-RU",
  "Arabic": "ar-SA",
  "Hindi": "hi-IN",
  "Turkish": "tr-TR",
  "Dutch": "nl-NL",
  "Swedish": "sv-SE",
  "Polish": "pl-PL",
  "Vietnamese": "vi-VN",
  "Thai": "th-TH"
};

// Preset samples for immediate premium user experiences
const PRESET_AUDIO_LESSONS = [
  {
    title: "Lesson 1: The Meticulous Scholar (Tech Education)",
    content: "The meticulous scholar conducted a resilient search to analyze the ambiguous criteria of artificial intelligence.",
    // Sample precalculated sequential word timings
    words: [
      { word: "The", start: 0.0, end: 0.4 },
      { word: "meticulous", start: 0.4, end: 1.2 },
      { word: "scholar", start: 1.2, end: 1.8 },
      { word: "conducted", start: 1.8, end: 2.5 },
      { word: "a", start: 2.5, end: 2.7 },
      { word: "resilient", start: 2.7, end: 3.4 },
      { word: "search", start: 3.4, end: 4.0 },
      { word: "to", start: 4.0, end: 4.3 },
      { word: "analyze", start: 4.3, end: 5.0 },
      { word: "the", start: 5.0, end: 5.3 },
      { word: "ambiguous", start: 5.3, end: 6.1 },
      { word: "criteria", start: 6.1, end: 6.9 },
      { word: "of", start: 6.9, end: 7.1 },
      { word: "artificial", start: 7.1, end: 7.8 },
      { word: "intelligence.", start: 7.8, end: 8.8 }
    ]
  },
  {
    title: "Lesson 2: Path of Serendipity (Poetic English)",
    content: "Under the silver moonlight Clara experienced serendipity finding obsolete maps of natural eloquence.",
    words: [
      { word: "Under", start: 0.0, end: 0.5 },
      { word: "the", start: 0.5, end: 0.8 },
      { word: "silver", start: 0.8, end: 1.3 },
      { word: "moonlight", start: 1.3, end: 2.0 },
      { word: "Clara", start: 2.0, end: 2.6 },
      { word: "experienced", start: 2.6, end: 3.4 },
      { word: "serendipity", start: 3.4, end: 4.4 },
      { word: "finding", start: 4.4, end: 5.0 },
      { word: "obsolete", start: 5.0, end: 5.8 },
      { word: "maps", start: 5.8, end: 6.3 },
      { word: "of", start: 6.3, end: 6.6 },
      { word: "natural", start: 6.6, end: 7.2 },
      { word: "eloquence.", start: 7.2, end: 8.4 }
    ]
  }
];

const POETIC_SUGGESTIONS_POOL = [
  {
    title: "Lesson 1: Path of Serendipity (Poetic English)",
    content: "Under the silver moonlight Clara experienced serendipity finding obsolete maps of natural eloquence."
  },
  {
    title: "Lesson 2: A Scholar's Echo (Academic Elegance)",
    content: "In a quiet library filled with obsolete volumes a curious reader finds exquisite words of serendipity."
  },
  {
    title: "Lesson 3: Winds of Nostalgia (Scenic Poetry)",
    content: "The whispers of windy seas bring nostalgia to travelers searching for a pristine harbor of hope."
  },
  {
    title: "Lesson 4: The Solitary Willow (Nature Reflection)",
    content: "Gazing at the ancient arch of the tree Clara felt a majestic breeze of serendipity and peaceful delight."
  },
  {
    title: "Lesson 5: Chasing Golden Sunsets (Vibrant Poetry)",
    content: "Sailing across amber sunset horizons explorers discovered meticulous stars lighting up ambiguous maps."
  },
  {
    title: "Lesson 6: Whispering Raindrops (Cozy Autumn Rain)",
    content: "Pitter patter falling rain plays a nostalgic rhythm on the rooftops washing away dark thoughts of winter."
  },
  {
    title: "Lesson 7: The Symphony of Morning (Spring Awakening)",
    content: "As dawn breaks over misty hills a meticulous sun paints shadows in elegant and resilient rays of golden warmth."
  },
  {
    title: "Lesson 8: Sea-Farer's Dream (Oceanic Serenade)",
    content: "Navigating deep ocean waves required a resilient compass guiding courageous crews toward beautiful natural wonders."
  },
  {
    title: "Lesson 9: The Loom of Memories (Woven Tapestry)",
    content: "Golden threads of time weave majestic dreams where simple nostalgia meets elegant hopes for tomorrow."
  },
  {
    title: "Lesson 10: Rays of Resilient Dawn (Poetic Hope)",
    content: "The morning light breaks cleanly through dark woods restoring nostalgic memories with natural eloquence."
  }
];

const generateLessonTimings = (title: string, content: string) => {
  const textWords = content.split(/\s+/).map(w => w.trim()).filter(Boolean);
  const totalSec = 8.5;
  const step = totalSec / Math.max(1, textWords.length);
  const wordsTimings = textWords.map((word, i) => {
    return {
      word,
      start: parseFloat((i * step).toFixed(1)),
      end: parseFloat(((i + 1) * step).toFixed(1))
    };
  });
  return {
    title,
    content,
    words: wordsTimings
  };
};

export default function AudioReader({
  decks,
  onAddItemToDeck,
  onCreateDeckAndAddItem,
  targetLanguage = "English",
  nativeLanguage = "English"
}: AudioReaderProps) {
  // Mutable lessons list state
  const [lessons, setLessons] = useState(() => PRESET_AUDIO_LESSONS);

  // Audio state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);

  // Subtitles / Sync status
  const [words, setWords] = useState<AudioWord[]>(PRESET_AUDIO_LESSONS[0].words);
  const [activeWordIndex, setActiveWordIndex] = useState<number>(-1);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Manual alignment helper
  const [customTranscriptText, setCustomTranscriptText] = useState<string>('');

  // Hover and clicked lookup states
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const [clickedWord, setClickedWord] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<WordDetails | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Saving states
  const [saveDeckId, setSaveDeckId] = useState<string>('');
  const [saveNewDeckName, setSaveNewDeckName] = useState<string>('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Synthesizer Speech backup fallback state
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [synthSpokenWordIndex, setSynthSpokenWordIndex] = useState<number>(-1);

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const highlightAnimationFrameRef = useRef<number | null>(null);

  // Set initial save selection
  useEffect(() => {
    if (decks.length > 0 && !saveDeckId) {
      setSaveDeckId(decks[0].id);
    }
  }, [decks, saveDeckId]);

  // Track actual audio timings with high-precision animation loop
  useEffect(() => {
    if (isPlaying && audioRef.current) {
      const updateTicks = () => {
        if (!audioRef.current) return;
        const curr = audioRef.current.currentTime;
        setCurrentTime(curr);

        // Find match word according to timestamp
        const activeIdx = words.findIndex(w => curr >= w.start && curr <= w.end);
        setActiveWordIndex(activeIdx);

        highlightAnimationFrameRef.current = requestAnimationFrame(updateTicks);
      };
      highlightAnimationFrameRef.current = requestAnimationFrame(updateTicks);
    } else {
      if (highlightAnimationFrameRef.current) {
        cancelAnimationFrame(highlightAnimationFrameRef.current);
      }
    }

    return () => {
      if (highlightAnimationFrameRef.current) {
        cancelAnimationFrame(highlightAnimationFrameRef.current);
      }
    };
  }, [isPlaying, words]);

  // Handle uploaded local audio file
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAudioFile(file);
    setErrorText(null);
    setIsPlaying(false);
    setWords([]);
    setActiveWordIndex(-1);
    setCurrentTime(0);

    const objectUrl = URL.createObjectURL(file);
    setAudioSrc(objectUrl);

    // Initial manual prompt
    setCustomTranscriptText("Paste or write the expected text of your audio here, or click to run our Gemini transcription parser!");
  };

  // Trigger Gemini API based Word Level Audio Alignment
  const handleAiTranscribe = async () => {
    if (!audioFile) {
      setErrorText("Please attach an audio document file first.");
      return;
    }

    setIsTranscribing(true);
    setErrorText(null);
    setWords([]);

    try {
      // Step 1: Read audio file, transform to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const res = reader.result as string;
          const base64Content = res.split(',')[1];
          resolve(base64Content);
        };
        reader.onerror = reject;
      });

      reader.readAsDataURL(audioFile);
      const base64Data = await base64Promise;

      // Send to server transcription
      const res = await fetch('/api/transcribe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: base64Data,
          mimeType: audioFile.type || "audio/mp3"
        })
      });

      let result;
      const resText = await res.text();
      try {
        result = JSON.parse(resText);
      } catch {
        if (!res.ok) {
          throw new Error(`Server error status ${res.status}: ${resText.slice(0, 150) || "Empty transcription response"}`);
        }
        throw new Error("Invalid transcription response format.");
      }

      if (!res.ok) {
        throw new Error(result.error || "Failed obtaining timing timestamps from AI models.");
      }

      if (result.words && result.words.length > 0) {
        setWords(result.words);
        setErrorText(null);
      } else {
        throw new Error("Gemini returned empty words. Check audio quality.");
      }

    } catch (e: any) {
      console.error(e);
      setErrorText(e.message || "Unable to parse timestamps. We provided a local linear alignment fallback below!");
      
      // Fallback: Smart Linear alignment of words across audio duration
      if (audioRef.current) {
        const duration = audioRef.current.duration || 10;
        alignLinearly(customTranscriptText || "This is a fallback alignment. Type some words to map them properly across your recording.", duration);
      }
    } finally {
      setIsTranscribing(false);
    }
  };

  // Helper: Distribute text clean tokens linearly across audio length
  const alignLinearly = (rawText: string, durationSec: number) => {
    const cleanWords = rawText
      .split(/\s+/)
      .map(w => w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/g, "").trim())
      .filter(w => w.length > 0);

    if (cleanWords.length === 0) return;

    const fraction = durationSec / cleanWords.length;
    const mapped: AudioWord[] = cleanWords.map((w, index) => ({
      word: w,
      start: index * fraction,
      end: (index + 1) * fraction
    }));

    setWords(mapped);
    setErrorText(null);
  };

  // Fast trigger to use linear align on user-pasted text
  const handleApplyLinearSync = () => {
    if (!audioRef.current) return;
    const dur = audioRef.current.duration || 10;
    alignLinearly(customTranscriptText, dur);
  };

  // Presets load triggers
  const handleLoadLessonPreset = (index: number) => {
    const lesson = lessons[index];
    setAudioFile(null);
    setAudioSrc(null); // Clean uploaded audio
    setWords(lesson.words);
    setActiveWordIndex(-1);
    setCurrentTime(0);
    setIsPlaying(false);
    setIsSynthesizing(false);
    setErrorText(null);
  };

  const handleSuggestDifferentTopic = (index: number) => {
    const currentTitles = lessons.map(l => l.title);
    const unusedOptions = POETIC_SUGGESTIONS_POOL.filter(p => !currentTitles.includes(p.title));
    const pool = unusedOptions.length > 0 ? unusedOptions : POETIC_SUGGESTIONS_POOL;
    
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const generated = generateLessonTimings(picked.title, picked.content);

    setLessons(prev => {
      const copy = [...prev];
      copy[index] = generated;
      return copy;
    });

    // Auto load suggestion
    setAudioFile(null);
    setAudioSrc(null);
    setWords(generated.words);
    setActiveWordIndex(-1);
    setCurrentTime(0);
    setIsPlaying(false);
    setIsSynthesizing(false);
    setErrorText(null);
  };

  // Synthesize Spoken text highlighting (zero requirements - 100% robust)
  const handleSpeakPresetWithHighlights = (textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      alert("Browser speech synthesis is not supported on your terminal.");
      return;
    }

    setIsSynthesizing(true);
    setSynthSpokenWordIndex(-1);
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const langCode = LANGUAGE_CODES[targetLanguage] || 'en-US';
    utterance.lang = langCode;
    utterance.rate = 0.85; // Slightly slower for student clarity

    const voices = window.speechSynthesis.getVoices();
    const voiceToUse = voices.find(v => v.lang.toLowerCase() === langCode.toLowerCase()) ||
                     voices.find(v => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())) ||
                     voices.find(v => v.lang.startsWith('en'));
    if (voiceToUse) {
      utterance.voice = voiceToUse;
    }

    const wordsArray = textToSpeak.split(/\s+/).map(w => w.replace(/[.,]/g, ""));

    // Track boundary events
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        // Estimate index from character index
        const textBefore = textToSpeak.substring(0, event.charIndex);
        const wordCount = textBefore.trim() === "" ? 0 : textBefore.trim().split(/\s+/).length;
        setSynthSpokenWordIndex(wordCount);
      }
    };

    utterance.onend = () => {
      setIsSynthesizing(false);
      setSynthSpokenWordIndex(-1);
    };

    utterance.onerror = () => {
      setIsSynthesizing(false);
      setSynthSpokenWordIndex(-1);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Click direct word to seek audio
  const handleWordTimestampSeek = (sec: number, index: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = sec;
      setCurrentTime(sec);
      setActiveWordIndex(index);
      if (!isPlaying) {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  // Click Word dictionary lookups
  const handleWordLookup = async (word: string) => {
    const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”\[\]]/g, "").trim();
    if (!cleanWord) return;

    setClickedWord(cleanWord);
    setIsSearching(true);
    setSearchError(null);
    setLookupResult(null);
    setSaveSuccessMessage(null);

    try {
      const response = await fetch('/api/explain-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: cleanWord, targetLanguage, nativeLanguage })
      });

      let data;
      const resText = await response.text();
      try {
        data = JSON.parse(resText);
      } catch {
        if (!response.ok) {
          throw new Error(`Server error status ${response.status}: ${resText.slice(0, 150) || "Empty response"}`);
        }
        throw new Error("Invalid dictionary response structure.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed looking up details for selected word.");
      }

      setLookupResult(data);
    } catch (err: any) {
      console.error(err);
      setSearchError(err.message || "Could not consult the AI vocab processor.");
    } finally {
      setIsSearching(false);
    }
  };

  // Deck Saves
  const handleSaveToSelected = () => {
    if (!lookupResult) return;
    if (saveDeckId) {
      onAddItemToDeck(saveDeckId, lookupResult);
      const targetDeck = decks.find(d => d.id === saveDeckId);
      setSaveSuccessMessage(`Saved to modern deck "${targetDeck?.name}"!`);
    }
  };

  const handleSaveToNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupResult || !saveNewDeckName.trim()) return;
    onCreateDeckAndAddItem(saveNewDeckName.trim(), lookupResult);
    setSaveSuccessMessage(`Saved to dynamic new deck "${saveNewDeckName.trim()}"!`);
    setSaveNewDeckName('');
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: AUDIO UPLOAD AND PRESET SELECTORS */}
      <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-3xs space-y-5 select-none text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black text-gray-950 dark:text-slate-50 uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <FileAudio className="w-4 h-4 text-emerald-500 animate-pulse" />
              Dynamic Subtitle Audio Synchronizer
            </h3>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 font-medium">
              Upload lectures or use pre-configured ESL speech lessons. Highlights words in real-time. Jump, hover, and search directly inside files!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />
            <button
              id="upload-audio-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-slate-950 hover:bg-black dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 font-black rounded-xl text-xs flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-3xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Audio File
            </button>
          </div>
        </div>

        {/* Dynamic Preset Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {lessons.map((preset, index) => (
            <div
              key={index}
              onClick={() => handleLoadLessonPreset(index)}
              className="p-3.5 rounded-2xl border bg-slate-50/50 hover:bg-amber-50/20 dark:bg-slate-950/25 dark:hover:bg-amber-950/10 border-slate-150 dark:border-slate-800 cursor-pointer transition-all flex items-center justify-between group relative"
            >
              <div className="space-y-1 pr-12">
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-amber-600 dark:text-amber-400 block font-mono">
                  {index === 0 ? "Educational Aligned Standard Track" : "Poetic Inspiration Track"}
                </span>
                <span className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {preset.title}
                </span>
              </div>
              
              <div className="flex items-center gap-1.5 shrink-0 z-10">
                <button
                  type="button"
                  title="🔄 Suggest new Poetic Topic/Context"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSuggestDifferentTopic(index);
                  }}
                  className="p-1.5 hover:bg-amber-500/10 dark:hover:bg-amber-500/20 rounded-lg text-amber-600 dark:text-amber-400 cursor-pointer transition-all active:scale-90 flex items-center justify-center border border-amber-500/10 hover:border-amber-500/35 shadow-3xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
                <Bookmark className="w-4 h-4 text-slate-350 shrink-0 group-hover:text-amber-400 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AUDIO PLAYER & AI ALIGNER SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT 8 PARTS: SUBTITLE SCREEN & PLAYER CONTROLLERS */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-3xs space-y-5">
          
          {/* Subtitle Play Zone */}
          <div className="border border-slate-100 dark:border-slate-850 bg-slate-50/70 dark:bg-slate-950/30 rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-150/40 dark:border-slate-800 pb-2 select-none">
              <span className="text-[8px] uppercase tracking-widest font-black text-slate-400 dark:text-slate-500 font-mono">
                {isSynthesizing ? "Speech Synthesizer Playing" : "Synced Captions / Subtitles"}
              </span>
              <span className="text-3xs font-black uppercase text-amber-500">
                {words.length > 0 ? `${words.length} synced words` : "No subtitle sync available"}
              </span>
            </div>

            {/* REAL-TIME HIGHLIGHTS READING PAD */}
            <div 
              className="text-base md:text-lg leading-relaxed tracking-wide select-none outline-none font-sans py-4"
              style={{ minHeight: '160px' }}
            >
              {words.length === 0 ? (
                <div className="text-center py-6 text-slate-400 dark:text-slate-600 space-y-2 select-none">
                  <Music className="w-8 h-8 mx-auto animate-bounce text-slate-300" />
                  <p className="text-xs font-semibold">Ready for alignment!</p>
                  <p className="text-[10px] max-w-sm mx-auto">
                    Type or paste subtitles below then click **Apply Linear Sync**, or trigger the **AI Transcribe** button to generate automated second timestamps!
                  </p>
                </div>
              ) : (
                <p className="flex flex-wrap gap-x-1.5 gap-y-2 select-none">
                  {words.map((item, idx) => {
                    // Check if active word (either audio player or speech synthesizer)
                    const isSpoken = isSynthesizing 
                      ? idx === synthSpokenWordIndex
                      : idx === activeWordIndex;
                    
                    const isHovered = hoveredWord?.toLowerCase() === item.word.toLowerCase();
                    const isClicked = clickedWord?.toLowerCase() === item.word.toLowerCase();

                    let textColors = "text-slate-700 dark:text-slate-300";
                    let wordBackground = "px-0.5 rounded";

                    if (isSpoken) {
                      wordBackground = "bg-emerald-505 bg-emerald-500 text-slate-950 px-1 py-0.5 font-black scale-105 duration-75 shadow-3xs rounded-md";
                      textColors = "text-slate-950";
                    } else if (isClicked) {
                      wordBackground = "bg-amber-500 text-slate-950 px-1 py-0.5 font-extrabold rounded-md shadow-3xs";
                      textColors = "text-slate-950";
                    } else if (isHovered) {
                      wordBackground = "bg-amber-100 dark:bg-amber-500/25 px-1 py-0.5 text-amber-900 dark:text-amber-350 rounded";
                    }

                    return (
                      <span
                        key={idx}
                        onMouseEnter={() => setHoveredWord(item.word)}
                        onMouseLeave={() => setHoveredWord(null)}
                        onClick={() => {
                          // Jump audio player to this starting time and search definition!
                          handleWordTimestampSeek(item.start, idx);
                          handleWordLookup(item.word);
                        }}
                        className={`inline-block transition-all duration-100 cursor-pointer font-sans select-none ${textColors} ${wordBackground}`}
                        title={`Speech position: ${item.start.toFixed(1)}s. Click to seek and search!`}
                      >
                        {item.word}
                      </span>
                    );
                  })}
                </p>
              )}
            </div>

            {/* Micro speech trigger for preset backing */}
            {words.length > 0 && (
              <div className="pt-3 border-t border-slate-105/40 dark:border-slate-805 flex items-center justify-between select-none">
                <span className="text-[10px] text-gray-400 italic">💡 Click on any word inside captions to skip audio position and search definitions!</span>
                
                {/* Fallback Audio synthesize voice speech button */}
                <button
                  type="button"
                  id="synth-speech-play"
                  onClick={() => {
                    const text = words.map(w => w.word).join(" ");
                    handleSpeakPresetWithHighlights(text);
                  }}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-205 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-black uppercase flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-3xs shrink-0"
                >
                  <Speech className="w-3.5 h-3.5 text-emerald-505" />
                  {isSynthesizing ? "Speaking Voice..." : "High-Sync Speech synthesis"}
                </button>
              </div>
            )}
          </div>

          {/* HTML5 PHYSICAL AUDIO PLAYER CONTAINER */}
          {audioSrc && (
            <div className="p-4 bg-slate-950 text-white rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
              <audio
                ref={audioRef}
                src={audioSrc}
                onLoadedMetadata={() => {
                  if (audioRef.current) setAudioDuration(audioRef.current.duration);
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="hidden"
              />

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    if (audioRef.current) {
                      if (isPlaying) {
                        audioRef.current.pause();
                        setIsPlaying(false);
                      } else {
                        audioRef.current.play();
                        setIsPlaying(true);
                      }
                    }
                  }}
                  className="p-3 bg-amber-500 rounded-xl text-slate-950 hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer shrink-0"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-slate-950" /> : <Play className="w-5 h-5 fill-slate-950" />}
                </button>

                <div className="space-y-0.5">
                  <p className="text-xs font-black tracking-tight flex items-center gap-1.5 duration-200 uppercase">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    {audioFile?.name || "Uploaded Lecture Track"}
                  </p>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Time: {currentTime.toFixed(1)}s / {audioDuration ? audioDuration.toFixed(1) : "0.0"}s
                  </div>
                </div>
              </div>

              {/* Progress Seek Bar */}
              <input
                type="range"
                min={0}
                max={audioDuration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (audioRef.current) {
                    audioRef.current.currentTime = val;
                    setCurrentTime(val);
                  }
                }}
                className="flex-1 accent-amber-500 h-1 bg-slate-800 rounded-lg appearance-auto cursor-pointer"
              />

              {/* Speed Settings for ESL learners */}
              <div className="flex items-center space-x-1.5 shrink-0 bg-slate-900 border border-slate-800/80 px-2 py-1 rounded-xl">
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-500">Speed:</span>
                {([0.75, 1.0, 1.25, 1.5] as const).map((rate) => (
                  <button
                    key={rate}
                    onClick={() => {
                      setPlaybackRate(rate);
                      if (audioRef.current) audioRef.current.playbackRate = rate;
                    }}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-all uppercase ${
                      playbackRate === rate ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TRANSCRIPT BUILDER ZONE: Paste & AI Sync Options */}
          {audioSrc && (
            <div className="border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 bg-slate-50/20 dark:bg-slate-950/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none">
                <div>
                  <h4 className="text-xs font-black text-slate-950 dark:text-slate-50 uppercase tracking-wider flex items-center gap-1 font-sans">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Synchronize Subtitles & Transcripts
                  </h4>
                  <p className="text-[10px] text-gray-400 dark:text-slate-400 mt-0.5">
                    Align words across the audio file. Perform AI transcription with Gemini or sync pasted scripts linearly.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="ai-transcribe-trigger"
                    onClick={handleAiTranscribe}
                    disabled={isTranscribing}
                    className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 dark:from-amber-600 dark:to-amber-700 text-slate-950 dark:text-white font-extrabold rounded-xl text-3xs tracking-widest uppercase flex items-center justify-center gap-1 disabled:opacity-50 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    {isTranscribing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        AI Parsing audio...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Sync word mapping
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Paste or Adjust Section */}
              <div className="space-y-2">
                <textarea
                  id="custom-transcript-field"
                  rows={3}
                  value={customTranscriptText}
                  onChange={(e) => setCustomTranscriptText(e.target.value)}
                  placeholder="Paste spelling transcript keywords to align properly..."
                  className="w-full bg-white dark:bg-slate-850 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 outline-none focus:ring-1 focus:ring-amber-400 resize-none font-medium text-left"
                />

                <div className="flex items-center justify-between select-none p-1 font-mono">
                  <span className="text-[9px] text-gray-400">Total script chars: {customTranscriptText.length}</span>
                  <button
                    onClick={handleApplyLinearSync}
                    className="text-3xs tracking-wider font-black text-amber-550 dark:text-amber-450 uppercase flex items-center gap-1 hover:underline cursor-pointer"
                    title="Divide the pasted narration words linearly across the dynamic audio timeline"
                  >
                    <ListRestart className="w-3 h-3" />
                    Apply Pasted Script Linearly
                  </button>
                </div>
              </div>

              {errorText && (
                <div className="p-3 bg-slate-900 border border-slate-750 rounded-xl flex items-center gap-2 text-3xs text-slate-350 select-none uppercase tracking-wide">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{errorText}</span>
                </div>
              )}
            </div>
          )}

        </div>

        {/* RIGHT PART: DYNAMIC HOVER DISPLAY & DICTIONARY DIALOG */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* HOVER INSPECTOR BY ITSELF */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 shadow-3xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3 select-none">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 flex items-center gap-1 font-mono">
                <Speech className="w-3.5 h-3.5 text-emerald-505" />
                Active Word Display
              </span>
              {hoveredWord && (
                <span className="bg-emerald-50/60 text-emerald-700 dark:bg-emerald-950/25 dark:text-emerald-400 px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider animate-pulse">
                  Active Focus
                </span>
              )}
            </div>

            {hoveredWord ? (
              <div className="space-y-3.5 text-center animate-fadeIn">
                <div className="py-5 px-3 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center space-y-3">
                  {/* Isolated Hovered word display by itself */}
                  <div className="text-2xl font-black font-sans tracking-tight text-slate-900 dark:text-slate-50 uppercase max-w-full truncate break-words">
                    {hoveredWord}
                  </div>

                  <button
                    onClick={() => {
                      try {
                        const utterance = new SpeechSynthesisUtterance(hoveredWord);
                        utterance.rate = 0.9;
                        window.speechSynthesis.cancel();
                        window.speechSynthesis.speak(utterance);
                      } catch (e) {}
                    }}
                    className="px-3 py-1 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700 rounded-xl text-[10px] font-extrabold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                  >
                    <Volume1 className="w-3.5 h-3.5 text-amber-500" />
                    Pronounce Word
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 dark:text-slate-500 select-none font-medium">
                  Hover onto terms when reviewing lessons to inspect them individually. Click any word to trigger automatic dictionary analysis.
                </p>
              </div>
            ) : (
              <div className="py-8 text-center bg-slate-100/30 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl flex flex-col items-center justify-center space-y-2 select-none">
                <Volume1 className="w-6 h-6 text-slate-300 dark:text-slate-700" />
                <p className="text-[10px] text-gray-400 max-w-[200px]">
                  Place your cursor over spelling words in the subtitle panels to show them standalone!
                </p>
              </div>
            )}
          </div>

          {/* DYNAMIC LOOKUP DRAWER FOR SELECTED TERM */}
          <div className="bg-slate-900 text-white dark:bg-slate-950/80 border border-slate-800 dark:border-slate-900 rounded-3xl p-5 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 select-none">
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider font-mono flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                Live dictionary Lookup
              </span>
              {clickedWord && (
                <span className="px-2 py-0.5 bg-slate-800 text-white rounded text-[8px] font-black uppercase font-mono">
                  Word: "{clickedWord}"
                </span>
              )}
            </div>

            {!clickedWord ? (
              <div className="py-12 text-center text-slate-400 space-y-2 select-none">
                <Search className="w-8 h-8 mx-auto text-slate-705 mb-2 animate-bounce" />
                <p className="text-xs font-bold text-slate-300">No Word Selected</p>
                <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto">
                  Click any word inside the player's subtitles to pull real-time Gemini ESL dictionaries instantly!
                </p>
              </div>
            ) : isSearching ? (
              <div className="py-16 text-center space-y-4">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-400 mx-auto"></div>
                <p className="text-xs text-slate-350 select-none font-semibold">Scanning AI Vocab databases...</p>
              </div>
            ) : searchError ? (
              <div className="py-6 text-center space-y-3">
                <AlertCircle className="w-8 h-8 mx-auto text-red-500" />
                <p className="text-xs text-red-400 font-bold">Incompatible Term</p>
                <p className="text-[10px] text-slate-400">{searchError}</p>
              </div>
            ) : lookupResult ? (
              
              <div className="space-y-4 pt-3 animate-fadeIn">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xl font-black tracking-tight text-white font-sans">{lookupResult.word}</h4>
                    <AudioPronounce text={lookupResult.word} size="md" className="bg-slate-800 border border-slate-700/80" targetLanguage={targetLanguage} />
                  </div>
                  {lookupResult.ipa && (
                    <span className="text-xs text-amber-450 font-mono font-medium block">{lookupResult.ipa}</span>
                  )}
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl space-y-1">
                  <span className="text-[8px] uppercase font-black text-slate-500 tracking-widest font-mono">ESL Dictionary Definition:</span>
                  <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                    {lookupResult.definition}
                  </p>
                </div>

                {lookupResult.synonyms && lookupResult.synonyms.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[8px] uppercase font-black text-slate-500 tracking-widest font-mono block">English Synonyms:</span>
                    <div className="flex flex-wrap gap-1">
                      {lookupResult.synonyms.map((syn, index) => (
                        <span 
                          key={index}
                          className="px-2 py-0.5 bg-slate-850 rounded-md text-[10px] font-bold text-slate-350 border border-slate-700/50"
                        >
                          {syn}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {lookupResult.examples && lookupResult.examples.length > 0 && (
                  <div className="p-3 bg-slate-850 rounded-xl border border-slate-800">
                    <span className="text-[8px] uppercase font-black text-slate-550 tracking-widest font-mono block">Real Contextual Dialogue:</span>
                    <blockquote className="text-[11px] text-slate-205 block italic pt-1 font-semibold">
                      "{lookupResult.examples[0].english}"
                    </blockquote>
                    <p className="text-[9px] text-slate-500 mt-1 uppercase tracking-wider">
                      Context: {lookupResult.examples[0].context}
                    </p>
                  </div>
                )}

                {/* SAVING PORT PANEL */}
                <div className="pt-4 border-t border-slate-800 space-y-4">
                  
                  {saveSuccessMessage ? (
                    <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl flex items-center gap-2 text-3xs text-emerald-400 font-bold uppercase tracking-wider animate-fadeIn select-none">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{saveSuccessMessage}</span>
                    </div>
                  ) : (
                    <>
                      <h5 className="text-[10px] font-black uppercase text-amber-400 tracking-widest font-mono">
                        💾 Save to Vocabulary Books:
                      </h5>

                      {/* Add to current folder decks */}
                      <div className="space-y-2 flex flex-col pt-1">
                        <label className="text-[8px] tracking-wider uppercase font-black text-slate-555 font-mono">
                          Select Destination Deck:
                        </label>
                        <div className="flex gap-1 bg-slate-850 p-1 rounded-xl">
                          <select
                            value={saveDeckId}
                            onChange={(e) => setSaveDeckId(e.target.value)}
                            className="px-2 py-1.5 bg-transparent rounded-lg text-xs font-bold text-white outline-none w-full"
                          >
                            {decks.map(d => (
                              <option key={d.id} value={d.id} className="text-slate-950">
                                {d.name} ({d.items.length})
                              </option>
                            ))}
                          </select>
                          <button
                            id="audio-save-btn"
                            type="button"
                            onClick={handleSaveToSelected}
                            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Save
                          </button>
                        </div>
                      </div>

                      {/* Add to a completely new folder deck */}
                      <form onSubmit={handleSaveToNew} className="space-y-2 pt-1 border-t border-slate-800/40">
                        <label className="text-[8px] tracking-wider uppercase font-black text-slate-555 font-mono block">
                          Or add to new deck folder:
                        </label>
                        <div className="flex gap-1 animate-fadeIn bg-slate-850 p-1 rounded-xl">
                          <input
                            type="text"
                            required
                            placeholder="New folder name..."
                            value={saveNewDeckName}
                            onChange={(e) => setSaveNewDeckName(e.target.value)}
                            className="px-2.5 py-1 text-xs text-white outline-none bg-transparent w-full"
                          />
                          <button
                            id="audio-create-save-btn"
                            type="submit"
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Create
                          </button>
                        </div>
                      </form>
                    </>
                  )}
                </div>

              </div>
            ) : null}
          </div>

        </div>

      </div>

    </div>
  );
}
