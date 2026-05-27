import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export const LANGUAGE_CODES: Record<string, string> = {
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

interface AudioPronounceProps {
  text: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  rate?: number; // Speed of speech: default is 0.9 or 1.0
  targetLanguage?: string;
}

export default function AudioPronounce({ text, className = "", size = "md", rate = 0.9, targetLanguage = "English" }: AudioPronounceProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.speechSynthesis) {
      setSupported(false);
    }
  }, []);

  const speak = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering parent clicks (like flashcard flips)
    
    if (!supported) return;

    // Stop current speaking
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const langCode = LANGUAGE_CODES[targetLanguage] || 'en-US';
    utterance.lang = langCode;
    utterance.rate = rate;

    // Try to find a premium/natural speaking voice for the target language
    const voices = window.speechSynthesis.getVoices();
    const voiceToUse = voices.find(v => v.lang.toLowerCase() === langCode.toLowerCase()) ||
                     voices.find(v => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())) ||
                     voices.find(v => v.lang.startsWith('en-US')) || 
                     voices.find(v => v.lang.startsWith('en'));
    if (voiceToUse) {
      utterance.voice = voiceToUse;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  if (!supported) {
    return (
      <span className="text-xs text-gray-400 font-mono" title="Speech synthesis unsupported in this browser">
        <VolumeX className="w-4 h-4 inline-block" />
      </span>
    );
  }

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6"
  };

  return (
    <button
      id={`speech-btn-${text.replace(/\s+/g, '-').slice(0, 20)}`}
      onClick={speak}
      className={`inline-flex items-center justify-center p-2 rounded-xl transition-all duration-300 disabled:opacity-50 cursor-pointer ${
        isSpeaking
          ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-350 ring-2 ring-amber-400 dark:ring-amber-500/50 scale-105 shadow-sm'
          : 'bg-gray-100/70 hover:bg-gray-200/80 text-gray-600 hover:text-gray-950 dark:bg-slate-850 dark:hover:bg-slate-800 dark:text-slate-350 dark:hover:text-white border border-gray-200/40 dark:border-slate-800 hover:border-gray-350 dark:hover:border-slate-700 shadow-3xs active:scale-95'
      } ${className}`}
      title={`Listen to reading of: "${text}"`}
      aria-label="Pronounce audio"
    >
      <Volume2 className={`${iconSizes[size]} ${isSpeaking ? 'animate-bounce' : ''}`} />
      
      {isSpeaking && (
        <span className="flex h-2 w-2 relative ml-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
      )}
    </button>
  );
}
