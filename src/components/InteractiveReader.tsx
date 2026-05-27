import React, { useState, useEffect, useRef } from 'react';
import { WordDetails, Deck } from '../types';
import { 
  Upload, 
  BookOpen, 
  Sparkles, 
  Plus, 
  Check, 
  FileText, 
  Volume2, 
  Volume1, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  AlertCircle, 
  RefreshCw,
  Search,
  Book,
  Maximize2,
  Trash2
} from 'lucide-react';
import AudioPronounce from './AudioPronounce';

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

interface InteractiveReaderProps {
  decks: Deck[];
  onAddItemToDeck: (deckId: string, wordDetails: WordDetails) => void;
  onCreateDeckAndAddItem: (deckName: string, wordDetails: WordDetails) => void;
  targetLanguage?: string;
  nativeLanguage?: string;
}

const DEMO_STORIES = [
  {
    title: "The Resilient Explorer (ESL Standard)",
    content: `In the heart of the majestic mountains, a resilient young explorer name Clara pursued an elegant quest. She was meticulously searching for an exquisite flower rumored to bloom only under a silver moonlight. People of the valley whispered that finding it required an articulation of courage and serendipity. Clara refused to let any ambiguous directions compromise her ambition. Her journey was filled with nostalgic reviews of old maps, but she remained pragmatic, knowing that obsolete routes would lead to nothing but danger. As she crested the windy peak, there it was—a perfect, luminous petal that vibrated with natural eloquence, representing a beautiful paradigm of nature's purity.`
  },
  {
    title: "AI and of Human Ingenuity (Business Tech)",
    content: `The rapid rise of intelligence has triggered a profound paradigm shift in modern industry. While systems offer meticulous automation, the ambiguous nature of customer empathy remains entirely human. To survive this innovation curve, team leaders must cultivate resilient workflows rather than relying on obsolete practices. By standardizing clean criteria, we can articulate elegant, pragmatic solutions that leverage both human eloquence and machine speed, rendering serendipity of business success a systematic habit rather than a random lucky bloom.`
  }
];

export default function InteractiveReader({
  decks,
  onAddItemToDeck,
  onCreateDeckAndAddItem,
  targetLanguage = "English",
  nativeLanguage = "English"
}: InteractiveReaderProps) {
  // Source inputs
  const [inputText, setInputText] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [pages, setPages] = useState<string[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [libError, setLibError] = useState<string | null>(null);

  // Hover and selection word states
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const [clickedWord, setClickedWord] = useState<string | null>(null);
  
  // API analysis result details
  const [lookupResult, setLookupResult] = useState<WordDetails | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Deck save options
  const [saveDeckId, setSaveDeckId] = useState<string>('');
  const [saveNewDeckName, setSaveNewDeckName] = useState('');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // AI Paragraph Generator States
  const [customTopic, setCustomTopic] = useState('');
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [isGeneratingParagraph, setIsGeneratingParagraph] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [savedPassages, setSavedPassages] = useState<{
    id: string;
    topic: string;
    title: string;
    content: string;
    translation?: string;
    vocabulary: string[];
    createdAt: string;
  }[]>(() => {
    try {
      const stored = localStorage.getItem('vocab_memorizer_passages');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Save passages when state changes
  useEffect(() => {
    try {
      localStorage.setItem('vocab_memorizer_passages', JSON.stringify(savedPassages));
    } catch (e) {
      console.error("Could not write passages to localStorage:", e);
    }
  }, [savedPassages]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize initial save deck option
  useEffect(() => {
    if (decks.length > 0 && !saveDeckId) {
      setSaveDeckId(decks[0].id);
    }
  }, [decks, saveDeckId]);

  // Load PDF script library upon demand securely
  const ensurePdfjsLoaded = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) {
        resolve((window as any).pdfjsLib);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
      script.onload = () => {
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
        resolve(pdfjsLib);
      };
      script.onerror = () => {
        reject(new Error("Unable to fetch PDF rendering script libraries from CDN. Confirm internet access."));
      };
      document.body.appendChild(script);
    });
  };

  // Parsing file uploaded
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setLibError(null);
    setFileName(file.name);
    
    try {
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const pdfjs = await ensurePdfjsLoaded();
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        
        const extractedPages: string[] = [];
        const numPages = pdf.numPages;

        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(' ');
          extractedPages.push(pageText);
        }

        if (extractedPages.length === 0 || extractedPages.every(p => !p.trim())) {
          // Attempt fallback utilizing Gemini OCR
          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const result = reader.result as string;
              const base64 = result.split(',')[1];
              resolve(base64);
            };
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(file);
          });

          const res = await fetch('/api/transcribe-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: base64Data })
          });

          let resData;
          const resText = await res.text();
          try {
            resData = JSON.parse(resText);
          } catch {
            if (!res.ok) {
              throw new Error(`Server error status ${res.status}: ${resText.slice(0, 150) || "Empty response"}`);
            }
            throw new Error("Invalid transcription response format.");
          }

          if (!res.ok) {
            throw new Error(resData.error || "Failed to parse PDF contents with AI.");
          }
          if (!resData.text || !resData.text.trim()) {
            throw new Error("This PDF seems to represent raw images or holds no extractable English characters.");
          }

          const ocrPages = resData.text
            .split('--- PAGE_BREAK ---')
            .map((p: string) => p.trim())
            .filter((p: string) => p.length > 0);

          if (ocrPages.length === 0) {
            throw new Error("This PDF seems to represent raw images or holds no extractable English characters.");
          }

          setPages(ocrPages);
          setCurrentPageIndex(0);
        } else {
          setPages(extractedPages);
          setCurrentPageIndex(0);
        }
      } else {
        // Assume text formats (standard txt, markdown, csv)
        const text = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (evt) => resolve(evt.target?.result as string || '');
          reader.onerror = () => reject(new Error("Failed reading the text file characters."));
          reader.readAsText(file);
        });

        // Break text manually into beautiful manageable chunks (~350 words per raw page)
        const textWords = text.split(/\s+/);
        const chunkPages: string[] = [];
        const wordsPerPage = 350;

        for (let idx = 0; idx < textWords.length; idx += wordsPerPage) {
          chunkPages.push(textWords.slice(idx, idx + wordsPerPage).join(' '));
        }

        setPages(chunkPages);
        setCurrentPageIndex(0);
      }
    } catch (err: any) {
      console.error(err);
      setLibError(err.message || "An error occurred extracting text from the provided archive.");
      setFileName(null);
      setPages([]);
    } finally {
      setIsParsing(false);
    }
  };

  // Paste raw string helper
  const handlePastedTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanStr = pastedText.trim();
    if (!cleanStr) return;

    setFileName("Pasted Article Context");
    
    // Break into columns of ~350 word intervals
    const textWords = cleanStr.split(/\s+/);
    const chunkPages: string[] = [];
    const wordsPerPage = 350;

    for (let idx = 0; idx < textWords.length; idx += wordsPerPage) {
      chunkPages.push(textWords.slice(idx, idx + wordsPerPage).join(' '));
    }

    setPages(chunkPages);
    setCurrentPageIndex(0);
    setLibError(null);
  };

  // Load Demo Text instant trigger
  const handleLoadDemo = (title: string, content: string) => {
    setFileName(title);
    
    const textWords = content.split(/\s+/);
    const chunkPages: string[] = [];
    const wordsPerPage = 350;

    for (let idx = 0; idx < textWords.length; idx += wordsPerPage) {
      chunkPages.push(textWords.slice(idx, idx + wordsPerPage).join(' '));
    }

    setPages(chunkPages);
    setCurrentPageIndex(0);
    setLibError(null);
  };

  const handleGenerateParagraph = async (topicToUse: string) => {
    if (!topicToUse || !topicToUse.trim()) return;
    setIsGeneratingParagraph(true);
    setGenerationError(null);

    try {
      const response = await fetch('/api/generate-paragraph', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicToUse,
          vocabulary: selectedWords,
          targetLanguage,
          nativeLanguage
        })
      });

      let data;
      const resText = await response.text();
      try {
        data = JSON.parse(resText);
      } catch {
        if (!response.ok) {
          throw new Error(`Server error status ${response.status}: ${resText.slice(0, 150) || "Empty response"}`);
        }
        throw new Error("Invalid response format from the AI generator.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate custom paragraph with AI.");
      }

      const { title, content, translation } = data;
      if (!content) {
        throw new Error("The AI returned empty passage content.");
      }

      // Add to history
      const newPassage = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
        topic: topicToUse,
        title: title || `Paragraph: ${topicToUse}`,
        content,
        translation,
        vocabulary: [...selectedWords],
        createdAt: new Date().toISOString()
      };

      setSavedPassages(prev => [newPassage, ...prev]);

      // Loaded inside reading sandbox immediately
      handleLoadDemo(newPassage.title, newPassage.content);
      
      // Clear inputs
      setCustomTopic('');
    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "An error occurred during AI paragraph generation.");
    } finally {
      setIsGeneratingParagraph(false);
    }
  };

  const toggleWordSelection = (word: string) => {
    setSelectedWords(prev => {
      const isSelected = prev.includes(word);
      if (isSelected) {
        return prev.filter(w => w !== word);
      } else {
        return [...prev, word];
      }
    });
  };

  // Words tokenization segmenter keeping punctuation clean but extractable
  const renderInteractiveText = (textString: string) => {
    if (!textString) return null;

    // Split keeping whitespaces
    const tokens = textString.split(/(\s+)/);

    return tokens.map((token, idx) => {
      const isWhitespace = /^\s+$/.test(token);
      if (isWhitespace) {
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      }

      // Check clean alphanumeric core to define if it's actual word
      const cleanWord = token.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”\[\]]/g, "").trim();
      const hasLetters = /[a-zA-Z]/.test(cleanWord);

      if (!hasLetters || cleanWord.length <= 1) {
        return <span key={idx}>{token}</span>;
      }

      // Exact styles depending on hover and clicked states
      const isWordHovered = hoveredWord?.toLowerCase() === cleanWord.toLowerCase();
      const isWordClicked = clickedWord?.toLowerCase() === cleanWord.toLowerCase();

      let textColors = "text-slate-800 dark:text-slate-200";
      let backgroundClasses = "hover:bg-amber-100 dark:hover:bg-amber-950/40 hover:text-amber-900 dark:hover:text-amber-300";

      if (isWordClicked) {
        backgroundClasses = "bg-amber-500 text-slate-950 px-1 py-0.5 rounded-md font-extrabold shadow-3xs";
        textColors = "text-slate-950";
      } else if (isWordHovered) {
        backgroundClasses = "bg-amber-100 dark:bg-amber-500/25 text-amber-900 dark:text-amber-300 px-1 py-0.5 rounded-md";
      }

      return (
        <span
          id={`reader-token-${cleanWord}-${idx}`}
          key={idx}
          onMouseEnter={() => setHoveredWord(cleanWord)}
          onMouseLeave={() => setHoveredWord(null)}
          onClick={() => handleWordClick(cleanWord)}
          className={`inline-block transition-all duration-150 cursor-pointer font-sans select-text scroll-m-1 ${backgroundClasses} ${textColors} font-medium`}
          title="Hover to display, click to search instantly!"
        >
          {token}
        </span>
      );
    });
  };

  // Dictionary look up executor
  const handleWordClick = async (word: string) => {
    setClickedWord(word);
    setIsSearching(true);
    setSearchError(null);
    setLookupResult(null);
    setSaveSuccessMessage(null);

    try {
      const response = await fetch('/api/explain-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, targetLanguage, nativeLanguage })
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
      setSearchError(err.message || "Could not consult the AI vocabulary processor.");
    } finally {
      setIsSearching(false);
    }
  };

  // Add word to study decks
  const handleSaveToSelected = () => {
    if (!lookupResult) return;

    if (saveDeckId) {
      onAddItemToDeck(saveDeckId, lookupResult);
      const targetDeck = decks.find(d => d.id === saveDeckId);
      setSaveSuccessMessage(`Successfully saved "${lookupResult.word}" to deck "${targetDeck?.name}"!`);
    }
  };

  const handleSaveToNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupResult || !saveNewDeckName.trim()) return;

    onCreateDeckAndAddItem(saveNewDeckName.trim(), lookupResult);
    setSaveSuccessMessage(`Created and saved "${lookupResult.word}" to new deck "${saveNewDeckName.trim()}"!`);
    setSaveNewDeckName('');
  };

  const handleSpeechHovered = () => {
    if (!hoveredWord) return;
    try {
      const utterance = new SpeechSynthesisUtterance(hoveredWord);
      const langCode = LANGUAGE_CODES[targetLanguage] || 'en-US';
      utterance.lang = langCode;
      utterance.rate = 0.9;
      
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => v.lang.toLowerCase() === langCode.toLowerCase()) || 
                          voices.find(v => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())) ||
                          voices.find(v => v.lang.startsWith('en'));
      if (targetVoice) {
        utterance.voice = targetVoice;
      }

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Speech Synthesis failed:", e);
    }
  };

  const activePageText = pages[currentPageIndex] || "";

  return (
    <div className="space-y-6">
      
      {/* CARD ZONE: FILE UPLOAD & PASTING SANDBOX */}
      {pages.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-3xs space-y-6 animate-fadeIn">
          <div className="text-center max-w-lg mx-auto space-y-2 select-none">
            <div className="p-4 bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-2xl inline-flex items-center justify-center">
              <BookOpen className="w-8 h-8 animate-pulse" />
            </div>
            <h3 className="text-lg font-black text-slate-950 dark:text-slate-50 uppercase tracking-tight">
              Interactive Book & Document Reader
            </h3>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Upload any English PDF textbook, raw text lecture, or paste your digital articles. Hover over any confusing word to view it, and click to extract definitions & examples instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            
            {/* Box 1: Real Local Drag & Drop Upload */}
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4 hover:border-amber-400 dark:hover:border-amber-500 transition-colors bg-slate-50/50 dark:bg-slate-950/20">
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf,.txt,.md,.json"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload-input"
              />
              <FileText className="w-10 h-10 text-slate-400 dark:text-slate-600" />
              <div className="text-center select-none">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-300">Choose a local file</p>
                <p className="text-[10px] text-gray-400 mt-1">Supports PDF, TXT, MD, JSON books</p>
              </div>

              <button
                type="button"
                id="file-upload-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isParsing}
                className="px-4 py-2 bg-slate-950 hover:bg-black dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                {isParsing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Extracting English Text...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    Select Book File
                  </>
                )}
              </button>
            </div>

            {/* Box 2: Quick Copy & Paste Article Form */}
            <form onSubmit={handlePastedTextSubmit} className="space-y-3.5 flex flex-col justify-between">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black text-slate-400 dark:text-slate-500 tracking-wider font-mono">
                  Or Paste English Text / Article Paragraph:
                </label>
                <textarea
                  id="reader-text-paste"
                  required
                  rows={4}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste textbook sections, foreign novel snippets, or article transcripts..."
                  className="w-full bg-gray-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-xl p-3 border border-gray-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-amber-500 h-28 resize-none font-medium leading-relaxed"
                />
              </div>

              <button
                type="submit"
                id="paste-submit-btn"
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Render Interactive Sandbox
              </button>
            </form>
          </div>

          {libError && (
            <div className="p-3 bg-red-50 dark:bg-red-955/40 border border-red-150 dark:border-red-900 rounded-xl flex items-center gap-2 text-xs text-red-700 dark:text-red-400 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{libError}</span>
            </div>
          )}

          {/* DYNAMIC TOPIC & PARAGRAPH GENERATOR COMPANION */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-dashed border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h4 className="text-xs uppercase font-black text-slate-900 dark:text-slate-50 tracking-wider flex items-center gap-1.5 font-sans">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  Dynamic AI Paragraph Generator
                </h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  Select recommended high-quality topics, write your own prompt context, or weave your vocabulary study list into a professional study paragraph!
                </p>
              </div>

              {savedPassages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to clear your previously written paragraphs history?")) {
                      setSavedPassages([]);
                    }
                  }}
                  className="text-[9px] uppercase font-black tracking-wider text-red-500 hover:text-red-600 flex items-center gap-1 py-1 px-2 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear Library History
                </button>
              )}
            </div>

            {generationError && (
              <div className="p-3 bg-red-50 dark:bg-red-955/40 border border-red-150 dark:border-red-900 rounded-xl flex items-center gap-2 text-xs text-red-700 dark:text-red-400 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{generationError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Left 7 cols: Suggested Topics & Custom Theme */}
              <div className="lg:col-span-7 space-y-4">
                {/* 1. SUGGESTED TOPICS */}
                <div className="space-y-2">
                  <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono block">
                    🌟 Suggested Themes & Contexts:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { topic: "The Resilient Explorer (ESL Standard)", desc: "A journey of courage and serendipity" },
                      { topic: "AI and of Human Ingenuity (Business Tech)", desc: "Paradigm shifts and customer empathy" },
                      { topic: "The Magic of Cosmic Exploration & Astronomy", desc: "Scientific backing and mental balance" },
                      { topic: "Traditional Culinary Arts & Dining Rituals", desc: "Traditional food history and custom cultures" },
                      { topic: "Climate Renaissance & Sustainable Energy", desc: "Environmental future and green architecture" },
                      { topic: "Classic High Stakes Business Strategy", desc: "Cohesive team building and pragmatic goals" }
                    ].map((item, i) => {
                      const idVal0 = `suggested-topic-box-${i}`;
                      return (
                        <button
                          id={idVal0}
                          key={i}
                          type="button"
                          disabled={isGeneratingParagraph}
                          onClick={() => handleGenerateParagraph(item.topic)}
                          className="p-3 bg-slate-50/80 hover:bg-amber-500/5 dark:bg-slate-950/25 dark:hover:bg-amber-500/10 border border-slate-150 dark:border-slate-805 hover:border-amber-300 dark:hover:border-amber-900 text-left rounded-xl transition-all cursor-pointer group flex flex-col justify-between h-20 disabled:opacity-50"
                        >
                          <span className="text-xs font-black text-slate-800 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                            {item.topic}
                          </span>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-snug">
                            {item.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. CUSTOM TOPIC INPUT */}
                <div className="space-y-2 pt-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono block">
                    ✍️ Or Write Your Own Personal Topic:
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="custom-ai-topic-input"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. A mystery story in Victorian London, or a speech about financial prudence..."
                      disabled={isGeneratingParagraph}
                      className="w-full bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-200 rounded-xl p-3 border border-slate-200 dark:border-slate-800 outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                    />
                    <button
                      type="button"
                      id="generate-paragraph-custom-btn"
                      disabled={isGeneratingParagraph || !customTopic.trim()}
                      onClick={() => handleGenerateParagraph(customTopic)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white disabled:text-slate-400 font-extrabold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer"
                    >
                      {isGeneratingParagraph ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>Compose</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Box 3: Try to weave vocabularies */}
              <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 pt-4 lg:pt-0 pl-0 lg:pl-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono block">
                      🎯 Integrate Study Vocabulary:
                    </span>
                    {selectedWords.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedWords([])}
                        className="text-[9px] uppercase text-amber-600 dark:text-amber-400 font-black hover:underline"
                      >
                        Clear ({selectedWords.length})
                      </button>
                    )}
                  </div>
                  
                  {/* Gather all words across decks */}
                  {(() => {
                    const allSavedItems = decks.flatMap(d => d.items);
                    const uniqueWords = Array.from(new Set(allSavedItems.map(item => item.word.toLowerCase())))
                      .map(lowercaseWord => allSavedItems.find(item => item.word.toLowerCase() === lowercaseWord));

                    if (uniqueWords.length === 0) {
                      return (
                        <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-400 font-medium select-none space-y-2 py-6">
                          <Layers className="w-6 h-6 text-slate-350 mx-auto dark:text-slate-700" />
                          <p className="text-[10px] text-slate-400 leading-normal max-w-[180px] mx-auto">
                            No study words saved in your Decks yet. Save words while reading to weave them into new creative paragraphs!
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-2">
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-normal">
                          Select the vocabulary items you want the AI to incorporate seamlessly inside your professional generated text:
                        </p>
                        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-slate-50/50 dark:bg-slate-950/30 rounded-xl border border-slate-100 dark:border-slate-800">
                          {uniqueWords.map((item, idx) => {
                            if (!item) return null;
                            const isSelected = selectedWords.includes(item.word);
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => toggleWordSelection(item.word)}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                                  isSelected 
                                    ? "bg-amber-500 border-amber-500 text-white dark:text-slate-950" 
                                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-300 dark:hover:border-amber-800"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" />}
                                <span>{item.word}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="bg-slate-50 dark:bg-slate-950/45 p-3 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-2 select-none">
                  <div className="flex items-center gap-2">
                    <div className="p-1 px-1.5 bg-emerald-500/10 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-wider font-mono">
                      Info
                    </div>
                    <span className="text-[10px] font-black text-slate-800 dark:text-slate-200">
                      Why weave vocabulary?
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-relaxed">
                    Seeing the words you are currently studying active inside high-quality, professional, themed passages improves cognitive recall and helps lock meanings in long-term memory!
                  </p>
                </div>
              </div>

            </div>

            {/* 3. PARAGRAPHS WRITTEN BEFORE (HISTORY LIBRARY) */}
            {savedPassages.length > 0 && (
              <div className="pt-3 border-t border-slate-100/50 dark:border-slate-800/50 space-y-2 select-none">
                <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-widest font-mono flex items-center gap-1">
                  📖 Previously Generated Paragraphs Library (written before):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {savedPassages.slice(0, 9).map((passage) => (
                    <div
                      key={passage.id}
                      onClick={() => handleLoadDemo(passage.title, passage.content)}
                      className="p-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-950 border border-slate-150 dark:border-slate-800 hover:border-amber-505 dark:hover:border-amber-505/40 rounded-xl transition-all cursor-pointer text-left space-y-1 group relative shadow-3xs"
                    >
                      <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500 block font-mono">
                        {new Date(passage.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <h5 className="text-xs font-black text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1 font-sans">
                        {passage.title}
                      </h5>
                      <p className="text-[10px] text-gray-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {passage.content}
                      </p>
                      {passage.vocabulary.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1 opacity-80">
                          {passage.vocabulary.map((w, index) => (
                            <span key={index} className="text-[8px] font-bold bg-amber-50 dark:bg-amber-950/20 px-1.5 py-0.5 rounded text-amber-700 dark:text-amber-400">
                              {w}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      ) : (

        // MASTER READER SPLIT DASHBOARD LAYOUT
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn items-start">
          
          {/* LEFT 8 COLUMNS: PAGINATED TEXT PANEL */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-3xs space-y-5">
            
            {/* Nav Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4 gap-3 select-none">
              <div>
                <span className="text-[8px] uppercase tracking-widest font-black text-amber-700 dark:text-amber-450 font-mono">Interactive Book View</span>
                <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 truncate max-w-sm" title={fileName || 'Document'}>
                  📖 {fileName}
                </h3>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setFileName(null);
                    setPages([]);
                    setHoveredWord(null);
                    setClickedWord(null);
                    setLookupResult(null);
                  }}
                  className="px-2.5 py-1.5 border border-slate-250 dark:border-slate-800 hover:border-red-400 text-slate-400 hover:text-red-550 dark:hover:text-red-400 text-3xs font-black uppercase rounded-lg tracking-wider"
                >
                  Close Doc
                </button>

                <div className="flex items-center bg-slate-100 dark:bg-slate-850 rounded-xl p-0.5 border border-slate-200 dark:border-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                  <button
                    disabled={currentPageIndex === 0}
                    onClick={() => {
                      setCurrentPageIndex(p => Math.max(0, p - 1));
                      setHoveredWord(null);
                    }}
                    className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2.5 select-none">
                    Page {currentPageIndex + 1} of {pages.length}
                  </span>
                  <button
                    disabled={currentPageIndex === pages.length - 1}
                    onClick={() => {
                      setCurrentPageIndex(p => Math.min(pages.length - 1, p + 1));
                      setHoveredWord(null);
                    }}
                    className="p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded-lg disabled:opacity-30 transition-all"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* THE PARSED ACTIVE WORKSPACE TEXT ZONE */}
            <div 
              className="p-5 md:p-6 bg-slate-50/50 dark:bg-slate-950/25 rounded-2xl border border-slate-100 dark:border-slate-850 text-sm md:text-base leading-relaxed tracking-wide select-none outline-none font-sans"
              style={{ minHeight: '340px' }}
            >
              {renderInteractiveText(activePageText)}
            </div>

            {/* Quick footer tips */}
            <div className="text-[10px] text-gray-400 dark:text-slate-500 italic flex items-center gap-1 select-none">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Tip: Hover on any term to see it displayed individually. Click the term to extract definitions & everyday life examples!</span>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: THE MAGIC FLOATING / LOOKUP PANEL */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* ELEMENT 1: THE DEREGISTENT HOVER WIDGET */}
            <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3 select-none">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-950 dark:text-slate-100 flex items-center gap-1 font-mono">
                  <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                  Hover Inspector
                </span>
                {hoveredWord && (
                  <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/35 dark:text-amber-400 px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider animate-pulse">
                    Hovering Active
                  </span>
                )}
              </div>

              {hoveredWord ? (
                <div className="space-y-4 text-center">
                  <div className="py-5 px-3 bg-slate-50 dark:bg-slate-950/30 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center space-y-3">
                    {/* The word "by itself" */}
                    <div className="text-2xl font-black font-sans tracking-tight text-slate-900 dark:text-slate-50 uppercase max-w-full truncate break-words">
                      {hoveredWord}
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        id="speech-hovered-speaker"
                        onClick={handleSpeechHovered}
                        className="px-3 py-1 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700/80 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                        title="Pronounce word rate"
                      >
                        <Volume1 className="w-3.5 h-3.5 text-amber-500" />
                        Listen
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-400 dark:text-slate-500 select-none">
                    Click the word to analyze dictionary translations, everyday examples, and map into folders.
                  </p>
                </div>
              ) : (
                <div className="py-8 text-center bg-slate-100/30 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl flex flex-col items-center justify-center space-y-2 select-none">
                  <Volume1 className="w-6 h-6 text-slate-300 dark:text-slate-700" />
                  <p className="text-[10px] text-gray-400 max-w-[200px]">
                    Place your cursor over any word inside the reading panel to see it shown dynamically by itself!
                  </p>
                </div>
              )}
            </div>

            {/* ELEMENT 2: LIVE DICTIONARY LOOKUP / DECK SAVE */}
            <div className="bg-slate-900 text-white dark:bg-slate-950/80 border border-slate-800 dark:border-slate-900 rounded-3xl p-5 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 select-none">
                <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider font-mono flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Live dictionary Lookup
                </span>
                {clickedWord && (
                  <span className="px-2 py-0.5 bg-slate-800 text-white rounded text-[8px] font-black uppercase font-mono">
                    Focus: "{clickedWord}"
                  </span>
                )}
              </div>

              {!clickedWord ? (
                <div className="py-12 text-center text-slate-400 space-y-2 select-none">
                  <Search className="w-8 h-8 mx-auto text-slate-700 mb-2 animate-bounce" />
                  <p className="text-xs font-bold text-slate-300">No Word Selected</p>
                  <p className="text-[10px] text-slate-500 max-w-[220px] mx-auto">
                    Click any word inside the reading sandbox to trigger server-side Gemini look-ups instantly!
                  </p>
                </div>
              ) : isSearching ? (
                <div className="py-16 text-center space-y-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-400 mx-auto"></div>
                  <p className="text-xs text-slate-350 select-none font-semibold">Consulting AI Second Language Tutor...</p>
                </div>
              ) : searchError ? (
                <div className="py-6 text-center space-y-3">
                  <AlertCircle className="w-8 h-8 mx-auto text-red-500" />
                  <p className="text-xs text-red-400 font-bold">Analysis Failed</p>
                  <p className="text-[10px] text-slate-400">{searchError}</p>
                </div>
              ) : lookupResult ? (
                
                // DISPLAY SEARCH RESULTS FOR CLICKED TERM
                <div className="space-y-4 pt-3 animate-fadeIn">
                  
                  {/* Results Summary */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xl font-black tracking-tight text-white font-sans">{lookupResult.word}</h4>
                      <AudioPronounce text={lookupResult.word} size="md" className="bg-slate-800 border border-slate-700" targetLanguage={targetLanguage} />
                    </div>
                    {lookupResult.ipa && (
                      <span className="text-xs text-amber-400 font-mono font-medium block">{lookupResult.ipa}</span>
                    )}
                  </div>

                  {/* Definition block */}
                  <div className="p-3 bg-slate-800/80 rounded-xl space-y-1">
                    <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest font-mono">Simple English Definition:</span>
                    <p className="text-xs text-slate-205 leading-relaxed font-semibold">
                      {lookupResult.definition}
                    </p>
                  </div>

                  {/* Synonyms */}
                  {lookupResult.synonyms && lookupResult.synonyms.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[9px] uppercase font-black text-slate-500 tracking-widest font-mono block">ESL Synonyms:</span>
                      <div className="flex flex-wrap gap-1">
                        {lookupResult.synonyms.map((syn, index) => (
                          <span 
                            key={index}
                            className="px-2 py-0.5 bg-slate-800 rounded-md text-[10px] font-bold text-slate-300 border border-slate-700/60"
                          >
                            {syn}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contextual expression */}
                  {lookupResult.examples && lookupResult.examples.length > 0 && (
                    <div className="p-3 bg-slate-850 rounded-xl border border-slate-800">
                      <span className="text-[8px] uppercase font-black text-slate-500 tracking-widest font-mono block">Contextual Spec:</span>
                      <blockquote className="text-[11px] text-slate-200 block italic pt-1 font-semibold">
                        "{lookupResult.examples[0].english}"
                      </blockquote>
                      <p className="text-[9px] text-slate-500 mt-1">
                        Context: {lookupResult.examples[0].context}
                      </p>
                    </div>
                  )}

                  {/* SAVING TO STUDY DECKS PORTAL */}
                  <div className="pt-4 border-t border-slate-800 space-y-4">
                    
                    {saveSuccessMessage ? (
                      <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl flex items-center gap-2 text-3xs text-emerald-400 font-bold uppercase tracking-wider animate-fadeIn select-none">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{saveSuccessMessage}</span>
                      </div>
                    ) : (
                      <>
                        <h5 className="text-[10px] font-black uppercase text-amber-400 tracking-widest font-mono">
                          💾 Add word to study:
                        </h5>

                        {/* Save to Existing Deck options */}
                        <div className="space-y-2 flex flex-col pt-1">
                          <label className="text-[8px] tracking-wider uppercase font-black text-slate-550 font-mono">
                            Add to Selected Deck:
                          </label>
                          <div className="flex gap-1">
                            <select
                              value={saveDeckId}
                              onChange={(e) => setSaveDeckId(e.target.value)}
                              className="px-2.5 py-1.5 bg-slate-850 rounded-xl text-xs font-bold text-white border border-slate-750 outline-none w-full"
                            >
                              {decks.map(d => (
                                <option key={d.id} value={d.id} className="text-slate-950">
                                  {d.name} ({d.items.length})
                                </option>
                              ))}
                            </select>
                            <button
                              id="reader-save-btn"
                              type="button"
                              onClick={handleSaveToSelected}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Save
                            </button>
                          </div>
                        </div>

                        {/* Save to a New Deck options */}
                        <form onSubmit={handleSaveToNew} className="space-y-2 pt-1 border-t border-slate-800/40">
                          <label className="text-[8px] tracking-wider uppercase font-black text-slate-550 font-mono block">
                            Or Save to New Named Deck:
                          </label>
                          <div className="flex gap-1 animate-fadeIn">
                            <input
                              type="text"
                              required
                              placeholder="New deck name..."
                              value={saveNewDeckName}
                              onChange={(e) => setSaveNewDeckName(e.target.value)}
                              className="px-3 py-1.5 bg-slate-850 rounded-xl text-xs text-white border border-slate-750 outline-none w-full"
                            />
                            <button
                              id="reader-create-save-btn"
                              type="submit"
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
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
      )}

    </div>
  );
}
