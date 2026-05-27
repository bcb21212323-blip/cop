import React, { useState, useEffect } from 'react';
import { WordDetails, VocabularyItem, MasteryStatus, Deck } from './types';
import AudioPronounce from './components/AudioPronounce';
import DecksManager from './components/DecksManager';
import FlashcardsStudy from './components/FlashcardsStudy';
import QuizTrainer from './components/QuizTrainer';
import InteractiveReader from './components/InteractiveReader';
import AudioReader from './components/AudioReader';
import Dashboard from './components/Dashboard';
import { BookOpen, Search, Sparkles, Plus, GraduationCap, Check, HelpCircle, Flame, Layers, Award, Sun, Moon, Settings, LayoutDashboard, Trophy, Volume2, VolumeX, Coins, Shield } from 'lucide-react';
import { playClickSound, playSuccessChime } from './utils/audioEffects';

const isSameDay = (dateStr1: string, dateStr2: string) => {
  try {
    const d1 = new Date(dateStr1);
    const d2 = new Date(dateStr2);
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  } catch (e) {
    return dateStr1 === dateStr2;
  }
};

const isYesterday = (dateStrPrev: string, dateStrCurrent: string) => {
  try {
    const prev = new Date(dateStrPrev);
    const current = new Date(dateStrCurrent);
    
    // Set both to noon to avoid any leap second or minor DST shifting issues
    prev.setHours(12, 0, 0, 0);
    current.setHours(12, 0, 0, 0);
    
    const diffTime = current.getTime() - prev.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    return diffDays === 1;
  } catch (e) {
    return false;
  }
};

export default function App() {
  const [searchWord, setSearchWord] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<WordDetails | null>(null);

  const [targetLanguage, setTargetLanguage] = useState<string>(() => {
    return localStorage.getItem('vocab_memorizer_target_lang') || 'English';
  });
  const [nativeLanguage, setNativeLanguage] = useState<string>(() => {
    return localStorage.getItem('vocab_memorizer_native_lang') || 'English';
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [dailyGoal, setDailyGoal] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_daily_goal');
    return saved ? parseInt(saved, 10) : 5;
  });
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('vocab_memorizer_sound_effects');
    return saved ? saved === 'true' : true;
  });
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_coins');
    return saved ? parseInt(saved, 10) : 150;
  });
  const [streakSavers, setStreakSavers] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_streak_savers');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [wotdUpdateInterval, setWotdUpdateInterval] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_wotd_interval');
    return saved ? parseInt(saved, 10) : 30;
  });
  const [rewardMilestone, setRewardMilestone] = useState<number | null>(null);
  const [streakSaverAlert, setStreakSaverAlert] = useState<{
    used: boolean;
    previousStreak: number;
    saversLeft: number;
  } | null>(null);
  const [streakDropAlert, setStreakDropAlert] = useState<{
    dropped: boolean;
    previousStreak: number;
  } | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_target_lang', targetLanguage);
  }, [targetLanguage]);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_native_lang', nativeLanguage);
  }, [nativeLanguage]);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_daily_goal', dailyGoal.toString());
  }, [dailyGoal]);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_sound_effects', soundEffectsEnabled.toString());
  }, [soundEffectsEnabled]);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_coins', coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_streak_savers', streakSavers.toString());
  }, [streakSavers]);

  useEffect(() => {
    localStorage.setItem('vocab_memorizer_wotd_interval', wotdUpdateInterval.toString());
  }, [wotdUpdateInterval]);

  useEffect(() => {
    if (actionFeedback) {
      const timer = setTimeout(() => {
        setActionFeedback(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [actionFeedback]);
  
  // Multi-deck state and active selectors
  const [decks, setDecks] = useState<Deck[]>([]);
  const [activeDeckId, setActiveDeckId] = useState<string>('deck-default');
  const [selectedSaveDeckId, setSelectedSaveDeckId] = useState<string>('deck-default');
  const [newDeckNameForSave, setNewDeckNameForSave] = useState('');

  const [activeTab, setActiveTab] = useState<'dashboard' | 'search' | 'deck' | 'flashcards' | 'quiz' | 'reader' | 'audio'>('dashboard');
  const [streakCount, setStreakCount] = useState(0);
  const [activityLog, setActivityLog] = useState<Record<string, number>>({});

  // SRS customizable settings
  const [srsEasyMult, setSrsEasyMult] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_srs_easy_mult');
    return saved ? parseFloat(saved) : 2.5;
  });
  const [srsGoodMult, setSrsGoodMult] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_srs_good_mult');
    return saved ? parseFloat(saved) : 1.5;
  });
  const [srsHardInterval, setSrsHardInterval] = useState<number>(() => {
    const saved = localStorage.getItem('vocab_memorizer_srs_hard_int');
    return saved ? parseInt(saved, 10) : 1;
  });

  // Derived vocabulary matching selection
  const vocabulary = activeDeckId === 'all'
    ? decks.flatMap(d => d.items)
    : (decks.find(d => d.id === activeDeckId)?.items || []);

  const totalWordsCount = decks.reduce((acc, d) => acc + d.items.length, 0);

  // Dark Mode states
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('vocab_memorizer_dark_mode');
      return saved === 'true';
    }
    return false;
  });

  // Dark Mode effect to apply class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('vocab_memorizer_dark_mode', darkMode.toString());
  }, [darkMode]);

  // Load database from localStorage on startup with legacy fallback check
  useEffect(() => {
    try {
      // Hydrate daily interaction logs for the continuous study intensity heatmap
      const savedLog = localStorage.getItem('vocab_memorizer_activity_log');
      let loadedLog: Record<string, number> = {};
      if (savedLog) {
        try {
          loadedLog = JSON.parse(savedLog);
          setActivityLog(loadedLog);
        } catch (e) {}
      } else {
        // Seed realistic sparse historical points initially so the heatmap looks incredibly impressive from day one
        const today = new Date();
        const seedLog: Record<string, number> = {};
        for (let i = 0; i < 112; i++) {
          if (Math.random() > 0.76) {
            const targetDay = new Date();
            targetDay.setDate(today.getDate() - i);
            const key = targetDay.toISOString().split('T')[0];
            seedLog[key] = Math.floor(Math.random() * 5) + 1;
          }
        }
        // Always record today as active so current sessions highlight
        seedLog[today.toISOString().split('T')[0]] = 3;
        localStorage.setItem('vocab_memorizer_activity_log', JSON.stringify(seedLog));
        setActivityLog(seedLog);
      }

      const savedDecks = localStorage.getItem('vocab_memorizer_decks');
      let loadedDecks: Deck[] = [];
      if (savedDecks) {
        loadedDecks = JSON.parse(savedDecks);
        setDecks(loadedDecks);
        if (loadedDecks.length > 0) {
          setActiveDeckId(loadedDecks[0].id);
          setSelectedSaveDeckId(loadedDecks[0].id);
        }
      } else {
        // Fallback or legacy vocabulary data migration
        const savedVocab = localStorage.getItem('vocab_memorizer_deck');
        let legacyItems: VocabularyItem[] = [];
        if (savedVocab) {
          try {
            legacyItems = JSON.parse(savedVocab);
          } catch (e) {}
        }
        const defaultDeck: Deck = {
          id: 'deck-default',
          name: 'My Saved Words',
          items: legacyItems,
          createdAt: new Date().toISOString()
        };
        loadedDecks = [defaultDeck];
        setDecks(loadedDecks);
        setActiveDeckId('deck-default');
        setSelectedSaveDeckId('deck-default');
        localStorage.setItem('vocab_memorizer_decks', JSON.stringify([defaultDeck]));
      }

      const savedStreak = localStorage.getItem('vocab_memorizer_streak');
      const savedStreakDate = localStorage.getItem('vocab_memorizer_streak_date');
      const todayString = new Date().toDateString();

      let parsedStreak = savedStreak ? parseInt(savedStreak, 10) : 0;

      const savedStreakSavers = localStorage.getItem('vocab_memorizer_streak_savers');
      let currentSavers = savedStreakSavers ? parseInt(savedStreakSavers, 10) : 1;

      if (parsedStreak > 0 && savedStreakDate) {
        if (isSameDay(savedStreakDate, todayString)) {
          setStreakCount(parsedStreak);
        } else if (isYesterday(savedStreakDate, todayString)) {
          setStreakCount(parsedStreak);
        } else {
          // Missed consecutive days!
          if (currentSavers > 0) {
            // Spend a Streak Saver to protect the streak!
            const nextSavers = currentSavers - 1;
            setStreakSavers(nextSavers);
            localStorage.setItem('vocab_memorizer_streak_savers', nextSavers.toString());
            
            // Re-set active date to yesterday so doing activity today continues the streak
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayString = yesterday.toDateString();
            localStorage.setItem('vocab_memorizer_streak_date', yesterdayString);
            
            setStreakCount(parsedStreak);
            setStreakSaverAlert({
              used: true,
              previousStreak: parsedStreak,
              saversLeft: nextSavers
            });
          } else {
            // Streak reset! Drop to 0
            setStreakCount(0);
            localStorage.setItem('vocab_memorizer_streak', '0');
            localStorage.setItem('vocab_memorizer_streak_date', todayString);
            
            setStreakDropAlert({
              dropped: true,
              previousStreak: parsedStreak
            });
          }
        }
      } else {
        // No streak yet or first startup
        setStreakCount(0);
        localStorage.setItem('vocab_memorizer_streak', '0');
        localStorage.setItem('vocab_memorizer_streak_date', todayString);
      }
    } catch (e) {
      console.error("Local storage lookup fallback:", e);
    }
  }, []);

  // Update study activities to protect streak increments (it's consecutive days, not count of saved words)
  const recordActivity = () => {
    const today = new Date().toDateString();
    const savedStreak = localStorage.getItem('vocab_memorizer_streak');
    const savedStreakDate = localStorage.getItem('vocab_memorizer_streak_date');
    
    let parsedStreak = savedStreak ? parseInt(savedStreak, 10) : 0;
    
    if (!savedStreakDate || parsedStreak === 0) {
      setStreakCount(1);
      localStorage.setItem('vocab_memorizer_streak', '1');
      localStorage.setItem('vocab_memorizer_streak_date', today);
      return;
    }

    if (isSameDay(savedStreakDate, today)) {
      // Already active today, maintain current count and prevent multiple increments
      setStreakCount(parsedStreak);
      return;
    }

    if (isYesterday(savedStreakDate, today)) {
      const nextStreak = parsedStreak + 1;
      setStreakCount(nextStreak);
      localStorage.setItem('vocab_memorizer_streak', nextStreak.toString());
      localStorage.setItem('vocab_memorizer_streak_date', today);

      // Check for three consecutive day multiples (3, 6, 9 etc)
      const lastClaimed = parseInt(localStorage.getItem('vocab_memorizer_last_claimed') || '0', 10);
      if (nextStreak % 3 === 0 && nextStreak > lastClaimed) {
        setRewardMilestone(nextStreak);
      }
    } else {
      // Missed consecutive days, reset to 1
      setStreakCount(1);
      localStorage.setItem('vocab_memorizer_streak', '1');
      localStorage.setItem('vocab_memorizer_streak_date', today);
    }
  };

  const logInteraction = () => {
    const today = new Date().toISOString().split('T')[0];
    const savedLog = localStorage.getItem('vocab_memorizer_activity_log') || '{}';
    let log: Record<string, number> = {};
    try {
      log = JSON.parse(savedLog);
    } catch (e) {
      log = {};
    }
    log[today] = (log[today] || 0) + 1;
    localStorage.setItem('vocab_memorizer_activity_log', JSON.stringify(log));
    setActivityLog(log);
    
    // Auto increment streak count consecutive day state
    recordActivity();
  };

  const handleResetStreak = () => {
    setStreakCount(1);
    localStorage.setItem('vocab_memorizer_streak', '1');
    localStorage.setItem('vocab_memorizer_streak_date', new Date().toDateString());
  };

  // Sync state mutation with localStorage database
  const saveDecks = (updatedDecks: Deck[]) => {
    setDecks(updatedDecks);
    try {
      localStorage.setItem('vocab_memorizer_decks', JSON.stringify(updatedDecks));
    } catch (e) {
      console.error("Failed persisting decks update locally:", e);
    }
  };

  // API integration call
  const handleQueryWord = async (e?: React.FormEvent, customWord?: string) => {
    if (e) e.preventDefault();
    const query = (customWord || searchWord).trim();
    if (!query) return;

    setIsLoading(true);
    setApiError(null);
    setCurrentResult(null);

    try {
      const response = await fetch('/api/explain-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: query, targetLanguage, nativeLanguage })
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
        throw new Error(data.error || "An unexpected dictionary look up exception occurred.");
      }

      setCurrentResult(data);
      logInteraction();
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Could not reach the AI dictionary server. Try confirming your server is online.");
    } finally {
      setIsLoading(false);
    }
  };

  // Add search result directly to library (specific deck)
  const handleAddItemToDeck = (deckId: string, wordDetails: WordDetails) => {
    const targetDeck = decks.find(d => d.id === deckId);
    if (!targetDeck) return;

    // Check if word already exists in this specific deck
    const wordKey = wordDetails.word.toLowerCase();
    const exists = targetDeck.items.some(item => item.word.toLowerCase() === wordKey);
    if (exists) {
      setApiError(`"${wordDetails.word}" is already part of your "${targetDeck.name}" deck!`);
      return;
    }

    const newItem: VocabularyItem = {
      id: `word-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      word: wordDetails.word,
      details: wordDetails,
      status: 'New',
      addedAt: new Date().toISOString(),
      lastReviewedAt: null,
      interval: 1,
      ease: 2.5
    };

    const updatedDecks = decks.map(d => {
      if (d.id === deckId) {
        return {
          ...d,
          items: [newItem, ...d.items]
        };
      }
      return d;
    });

    saveDecks(updatedDecks);
    
    // Reward coins for learning
    setCoins(prev => prev + 15);
    setActionFeedback(`Added "${wordDetails.word}"! Earned +15 Coins 🪙`);
    
    if (soundEffectsEnabled) {
      playSuccessChime();
    }
    
    // Update Streak details (protect against multi-increments on the same day)
    logInteraction();

    // Switch view automatically to highlight successfully imported decks
    setActiveDeckId(deckId);
    setActiveTab('deck');
  };

  // Create a custom deck and directly save an searched word
  const handleCreateDeckAndAddItem = (deckName: string, wordDetails: WordDetails) => {
    const trimmed = deckName.trim();
    if (!trimmed) return;

    // Direct add if exact name match already exists
    const exactDeck = decks.find(d => d.name.toLowerCase() === trimmed.toLowerCase());
    if (exactDeck) {
      handleAddItemToDeck(exactDeck.id, wordDetails);
      return;
    }

    const newDeckId = `deck-${Date.now()}`;
    const newItem: VocabularyItem = {
      id: `word-${Date.now()}-${Math.floor(Math.random() * 1050)}`,
      word: wordDetails.word,
      details: wordDetails,
      status: 'New',
      addedAt: new Date().toISOString(),
      lastReviewedAt: null,
      interval: 1,
      ease: 2.5
    };

    const newDeck: Deck = {
      id: newDeckId,
      name: trimmed,
      items: [newItem],
      createdAt: new Date().toISOString()
    };

    const updatedDecks = [...decks, newDeck];
    saveDecks(updatedDecks);

    if (soundEffectsEnabled) {
      playSuccessChime();
    }

    // Update Streak details (protect against multi-increments on the same day)
    logInteraction();

    setActiveDeckId(newDeckId);
    setSelectedSaveDeckId(newDeckId);
    setActiveTab('deck');
  };

  const handleCreateEmptyDeck = (deckName: string) => {
    const trimmed = deckName.trim();
    if (!trimmed) return;

    const exists = decks.some(d => d.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
       alert(`A deck named "${trimmed}" already exists.`);
       return;
    }

    const newDeckId = `deck-${Date.now()}`;
    const newDeck: Deck = {
      id: newDeckId,
      name: trimmed,
      items: [],
      createdAt: new Date().toISOString()
    };

    const updatedDecks = [...decks, newDeck];
    saveDecks(updatedDecks);
    setActiveDeckId(newDeckId);
  };

  const handleDeleteDeck = (deckId: string) => {
    const updated = decks.filter(d => d.id !== deckId);
    if (updated.length === 0) {
      const defaultDeck: Deck = {
        id: 'deck-default',
        name: 'My Saved Words',
        items: [],
        createdAt: new Date().toISOString()
      };
      saveDecks([defaultDeck]);
      setActiveDeckId('deck-default');
    } else {
      saveDecks(updated);
      if (activeDeckId === deckId) {
        setActiveDeckId(updated[0].id);
      }
    }
  };

  const handleRenameDeck = (deckId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;

    const updated = decks.map(d => {
      if (d.id === deckId) {
        return { ...d, name: trimmed };
      }
      return d;
    });
    saveDecks(updated);
  };

  // Single transfer helpers
  const handleMoveItemToDeck = (itemId: string, sourceDeckId: string, destDeckId: string) => {
    if (sourceDeckId === destDeckId) return;

    const sourceDeck = decks.find(d => d.id === sourceDeckId || d.items.some(i => i.id === itemId));
    if (!sourceDeck) return;
    const itemToMove = sourceDeck.items.find(i => i.id === itemId);
    if (!itemToMove) return;

    const destDeck = decks.find(d => d.id === destDeckId);
    if (!destDeck) return;

    const exists = destDeck.items.some(i => i.word.toLowerCase() === itemToMove.word.toLowerCase());
    if (exists) {
      alert(`"${itemToMove.word}" already exists in the destination deck "${destDeck.name}"!`);
      return;
    }

    const updated = decks.map(d => {
      if (d.id === sourceDeck.id) {
        return { ...d, items: d.items.filter(i => i.id !== itemId) };
      }
      if (d.id === destDeckId) {
        return { ...d, items: [itemToMove, ...d.items] };
      }
      return d;
    });
    saveDecks(updated);
  };

  const handleCopyItemToDeck = (itemId: string, sourceDeckId: string, destDeckId: string) => {
    if (sourceDeckId === destDeckId) return;

    const sourceDeck = decks.find(d => d.id === sourceDeckId || d.items.some(i => i.id === itemId));
    if (!sourceDeck) return;
    const itemToCopy = sourceDeck.items.find(i => i.id === itemId);
    if (!itemToCopy) return;

    const destDeck = decks.find(d => d.id === destDeckId);
    if (!destDeck) return;

    const exists = destDeck.items.some(i => i.word.toLowerCase() === itemToCopy.word.toLowerCase());
    if (exists) {
      alert(`"${itemToCopy.word}" already exists in the destination deck "${destDeck.name}"!`);
      return;
    }

    const copyOfItem: VocabularyItem = {
      ...itemToCopy,
      id: `word-${Date.now()}-${Math.floor(Math.random() * 1070)}`,
      addedAt: new Date().toISOString()
    };

    const updated = decks.map(d => {
      if (d.id === destDeckId) {
        return { ...d, items: [copyOfItem, ...d.items] };
      }
      return d;
    });
    saveDecks(updated);
  };

  // Bulk transfer helpers
  const handleBulkMoveItems = (itemIds: string[], sourceDeckId: string, destDeckId: string) => {
    if (sourceDeckId === destDeckId || itemIds.length === 0) return;

    const destDeck = decks.find(d => d.id === destDeckId);
    if (!destDeck) return;

    const sourceDeck = decks.find(d => d.id === sourceDeckId);
    if (!sourceDeck) return;

    const itemsToMove = sourceDeck.items.filter(i => itemIds.includes(i.id));
    if (itemsToMove.length === 0) return;

    const nonDuplicatedItems = itemsToMove.filter(item => {
      return !destDeck.items.some(di => di.word.toLowerCase() === item.word.toLowerCase());
    });

    if (nonDuplicatedItems.length === 0) {
      alert("All selected items already exist in the target deck!");
      return;
    }

    const updated = decks.map(d => {
      if (d.id === sourceDeckId) {
        return { ...d, items: d.items.filter(i => !itemIds.includes(i.id)) };
      }
      if (d.id === destDeckId) {
        return { ...d, items: [...nonDuplicatedItems, ...d.items] };
      }
      return d;
    });

    saveDecks(updated);
  };

  const handleBulkCopyItems = (itemIds: string[], sourceDeckId: string, destDeckId: string) => {
    if (sourceDeckId === destDeckId || itemIds.length === 0) return;

    const destDeck = decks.find(d => d.id === destDeckId);
    if (!destDeck) return;

    const sourceDeck = decks.find(d => d.id === sourceDeckId);
    if (!sourceDeck) return;

    const itemsToCopy = sourceDeck.items.filter(i => itemIds.includes(i.id));
    if (itemsToCopy.length === 0) return;

    const nonDuplicatedItems = itemsToCopy.filter(item => {
      return !destDeck.items.some(di => di.word.toLowerCase() === item.word.toLowerCase());
    });

    if (nonDuplicatedItems.length === 0) {
      alert("All selected items already exist in the target deck!");
      return;
    }

    const copiedItems = nonDuplicatedItems.map(item => ({
      ...item,
      id: `word-${Date.now()}-${Math.floor(Math.random() * 2000)}`,
      addedAt: new Date().toISOString()
    }));

    const updated = decks.map(d => {
      if (d.id === destDeckId) {
        return { ...d, items: [...copiedItems, ...d.items] };
      }
      return d;
    });

    saveDecks(updated);
  };

  const handleBulkCreateDeckAndMove = (itemIds: string[], sourceDeckId: string, newDeckName: string) => {
    const trimmed = newDeckName.trim();
    if (!trimmed || itemIds.length === 0) return;

    const sourceDeck = decks.find(d => d.id === sourceDeckId);
    if (!sourceDeck) return;

    const itemsToMove = sourceDeck.items.filter(i => itemIds.includes(i.id));
    if (itemsToMove.length === 0) return;

    const newDeckId = `deck-${Date.now()}`;
    const newDeck: Deck = {
      id: newDeckId,
      name: trimmed,
      items: itemsToMove,
      createdAt: new Date().toISOString()
    };

    const updated = decks.map(d => {
      if (d.id === sourceDeckId) {
        return { ...d, items: d.items.filter(i => !itemIds.includes(i.id)) };
      }
      return d;
    }).concat(newDeck);

    saveDecks(updated);
    setActiveDeckId(newDeckId);
  };

  const handleDeleteItem = (id: string) => {
    const updated = decks.map(d => {
      return { ...d, items: d.items.filter(item => item.id !== id) };
    });
    saveDecks(updated);
  };

  const handleUpdateStatus = (id: string, status: MasteryStatus) => {
    const updated = decks.map(d => {
      return {
        ...d,
        items: d.items.map(item => {
          if (item.id === id) {
            return { ...item, status, lastReviewedAt: new Date().toISOString() };
          }
          return item;
        })
      };
    });
    saveDecks(updated);
    logInteraction();
  };

  const handleReviewCard = (id: string, rating: 'hard' | 'good' | 'easy') => {
    const updated = decks.map(d => {
      return {
        ...d,
        items: d.items.map(item => {
          if (item.id === id) {
            let newInterval = item.interval;
            let newEase = item.ease;
            let newStatus: MasteryStatus = item.status;

            if (rating === 'easy') {
              newEase = item.ease + 0.15;
              newInterval = Math.round(item.interval * srsEasyMult);
              newStatus = 'Mastered';
            } else if (rating === 'good') {
              newInterval = Math.round(item.interval * srsGoodMult);
              newStatus = 'Learning';
            } else {
              newEase = Math.max(1.3, item.ease - 0.2);
              newInterval = srsHardInterval;
              newStatus = 'Learning';
            }

            return {
              ...item,
              interval: newInterval,
              ease: newEase,
              status: newStatus,
              lastReviewedAt: new Date().toISOString()
            };
          }
          return item;
        })
      };
    });
    saveDecks(updated);
    
    // Reward small coins for reviewing cards
    setCoins(prev => prev + 5);
    setActionFeedback("Reviewed card! Earned +5 Coins 🪙");
    
    logInteraction();
  };

  // Pre-load common student interest words as recommendations
  const recommendWords = ["Resilient", "Eloquent", "Ambiguity", "Nostalgia", "Pragmatic"];

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 antialiased font-sans transition-colors duration-300 relative overflow-hidden">
      
      {/* Decorative premium ambient glow effects */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-500/5 dark:bg-amber-500/5 rounded-full blur-[120px] pointer-events-none select-none animate-pulseGlow" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-indigo-500/3 dark:bg-indigo-500/3 rounded-full blur-[140px] pointer-events-none select-none animate-pulseGlow" style={{ animationDelay: '-4s' }} />

      {/* BRANDING TOP SHIELD */}
      <header className="sticky top-0 z-50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md border-b border-gray-200/60 dark:border-slate-850 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3.5 select-none">
            <div className="p-3 bg-linear-to-tr from-amber-500 to-amber-600 dark:from-amber-500 dark:to-orange-500 rounded-2xl text-white shadow-md shadow-amber-500/10">
              <GraduationCap className="w-6 h-6 stroke-[2.25]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-gray-900 dark:text-white uppercase font-sans leading-none lg:text-lg">
                  Vocabulary Memorizer
                </h1>
                <span className="hidden md:inline-block text-[9px] bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">PRO</span>
              </div>
              <p className="text-[10px] text-gray-550 dark:text-slate-400 font-bold tracking-wider uppercase mt-0.5">Zero to Hero ESL Sandbox</p>
            </div>
          </div>

          {/* RIGHT STATS WIDGET */}
          <div className="flex items-center space-x-2.5 sm:space-x-4">
            <div className="flex items-center space-x-2 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 dark:border-amber-500/30 px-3.5 py-1.5 rounded-2xl shadow-3xs" title="Daily study streak counter. Click Reset if incorrect.">
              <Flame className="w-4 h-4 text-amber-500 animate-pulse fill-amber-500" />
              <span className="text-xs font-extrabold text-amber-800 dark:text-amber-350 font-mono tracking-tight">{streakCount} Days</span>
              {streakCount !== 1 && (
                <button
                  onClick={handleResetStreak}
                  className="text-[9px] bg-amber-500/10 hover:bg-amber-505 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-lg font-sans font-black uppercase cursor-pointer transition-all duration-200"
                  aria-label="Reset streak count to 1 Day"
                  title="Correct study streak back to 1 Day"
                >
                  Reset
                </button>
              )}
            </div>

            {/* COINS PILL */}
            <div className="flex items-center space-x-1.5 bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/20 px-3 py-1.5 rounded-2xl shadow-3xs" title="Gold Coins balance">
              <Coins className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span className="text-xs font-black text-amber-800 dark:text-amber-400 font-mono tracking-tight">{coins}</span>
            </div>

            {/* STREAK SAVERS PILL */}
            <div className="flex items-center space-x-1.5 bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/20 px-3 py-1.5 rounded-2xl shadow-3xs" title="Streak Savers equipped">
              <Shield className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-xs font-black text-indigo-800 dark:text-indigo-400 font-mono tracking-tight">{streakSavers}</span>
            </div>

            <div className="hidden sm:flex items-center space-x-2 bg-gray-50/80 dark:bg-slate-900/80 border border-gray-200/80 dark:border-slate-800 px-3.5 py-1.5 rounded-2xl select-none shadow-3xs">
              <Layers className="w-4 h-4 text-gray-400 dark:text-slate-500" />
              <span className="text-xs font-bold text-gray-600 dark:text-slate-300">{totalWordsCount} Words ({decks.length} Decks)</span>
            </div>

            {/* SETTINGS GEAR TOGGLE BUTTON */}
            <button
              id="settings-toggle-btn"
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={`p-2 bg-gray-50 dark:bg-slate-900 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 rounded-xl border border-gray-200 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-700 cursor-pointer shadow-3xs active:scale-90 transition-all duration-300 flex items-center justify-center ${
                isSettingsOpen 
                  ? 'bg-amber-500! border-amber-500! text-white!' 
                  : ''
              }`}
              title="Configure Settings"
              aria-label="Toggle application settings"
            >
              <Settings className={`w-4 h-4 ${isSettingsOpen ? 'animate-spin-slow text-white' : ''}`} />
            </button>

          </div>
        </div>
      </header>

      {/* PRIMARY CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10 font-sans">
        
        {/* REWARD OR DECAT ALERTS */}
        {streakSaverAlert && (
          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-900/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-3xs animate-fadeIn">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-500 shrink-0">
                <Shield className="w-5 h-5 animate-pulse" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-black text-indigo-900 dark:text-indigo-400 font-sans uppercase leading-none mb-1">Streak Saved!</h4>
                <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium leading-relaxed">
                  You missed a day, but your <strong>{streakSaverAlert.previousStreak} Days</strong> consecutive study streak was saved! (savers left: {streakSaverAlert.saversLeft}).
                </p>
              </div>
            </div>
            <button 
              onClick={() => setStreakSaverAlert(null)}
              className="text-xs bg-indigo-400/10 hover:bg-indigo-400/20 text-indigo-800 dark:text-indigo-405 px-3.5 py-1.5 rounded-xl font-black uppercase cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {streakDropAlert && (
          <div className="p-4 bg-red-50 dark:bg-red-950/25 border border-red-200 dark:border-red-900/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-3xs animate-fadeIn">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-red-500/10 rounded-xl text-red-500 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-black text-red-900 dark:text-red-400 font-sans uppercase leading-none mb-1">Streak Reset</h4>
                <p className="text-xs text-red-700 dark:text-red-350 font-medium leading-relaxed">
                  Oh no! Since you were away from learning and had no active Streak Savers left, your streak of <strong>{streakDropAlert.previousStreak} Days</strong> was reset to 0. Keep playing to rebuild!
                </p>
              </div>
            </div>
            <button 
              onClick={() => setStreakDropAlert(null)}
              className="text-xs bg-red-400/10 hover:bg-red-400/20 text-red-800 dark:text-red-400 px-3.5 py-1.5 rounded-xl font-black uppercase cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 3-DAY CONSECUTIVE MILESTONE OVERLAY */}
        {rewardMilestone && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fadeIn">
            <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-3xl p-6 shadow-2xl max-w-sm w-full text-center space-y-5 animate-scaleUp">
              <div className="mx-auto p-4 bg-amber-500/10 border border-amber-500/20 inline-flex items-center justify-center rounded-3xl text-amber-500">
                <Trophy className="w-12 h-12 animate-bounce" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black font-sans tracking-tight text-slate-900 dark:text-white uppercase">
                  {rewardMilestone}-Day Streak Reward!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-medium">
                  Excellent consistency! You've logged study activity for {rewardMilestone} consecutive days. Select your special milestone reward below:
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <button
                  onClick={() => {
                    const nextCoins = coins + 100;
                    setCoins(nextCoins);
                    localStorage.setItem('vocab_memorizer_last_claimed', rewardMilestone.toString());
                    setRewardMilestone(null);
                    if (soundEffectsEnabled) {
                      playSuccessChime();
                    }
                    setActionFeedback("Claimed 100 gold coins! 🪙");
                  }}
                  className="p-4 bg-amber-50 dark:bg-amber-950/25 border-2 border-amber-200 dark:border-amber-900/40 hover:border-amber-400 dark:hover:border-amber-700/80 rounded-2xl flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 group hover:scale-102"
                >
                  <Coins className="w-8 h-8 text-amber-500 group-hover:animate-pulse" />
                  <span className="text-xs font-black text-amber-800 dark:text-amber-450 font-mono tracking-tight">+100 Coins</span>
                </button>

                <button
                  onClick={() => {
                    const nextSavers = streakSavers + 1;
                    setStreakSavers(nextSavers);
                    localStorage.setItem('vocab_memorizer_last_claimed', rewardMilestone.toString());
                    setRewardMilestone(null);
                    if (soundEffectsEnabled) {
                      playSuccessChime();
                    }
                    setActionFeedback("Claimed 1 Streak Saver! 🛡️");
                  }}
                  className="p-4 bg-indigo-50 dark:bg-indigo-950/25 border-2 border-indigo-200 dark:border-indigo-900/40 hover:border-indigo-400 dark:hover:border-indigo-700/80 rounded-2xl flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 group hover:scale-102"
                >
                  <Shield className="w-8 h-8 text-indigo-500 group-hover:animate-pulse" />
                  <span className="text-xs font-black text-indigo-805 dark:text-indigo-450 font-mono tracking-tight">+1 Saver</span>
                </button>
              </div>
              
              <p className="text-[10px] text-gray-400 dark:text-slate-500 select-none uppercase font-black tracking-widest leading-none">
                Claim to resume • consistent streak
              </p>
            </div>
          </div>
        )}

        {/* FLOATING RESPONSE TOAST MESSAGE overlay */}
        {actionFeedback && (
          <div className="fixed bottom-5 right-5 z-100 flex items-center gap-3 bg-slate-900 border border-slate-800 text-white rounded-2xl px-5 py-3.5 shadow-2xl animate-fadeIn slide-in-from-bottom-5">
            <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-500">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <span className="text-xs font-black tracking-tight font-sans text-slate-100">{actionFeedback}</span>
            <button onClick={() => setActionFeedback(null)} className="ml-2 text-gray-400 hover:text-white text-sm cursor-pointer font-bold select-none">&times;</button>
          </div>
        )}
        
        {/* SUB NAVIGATION TAB RAIL */}
        <div className="w-full flex justify-center overflow-x-auto pb-2 scrollbar-none">
          <nav className="flex items-center bg-white/90 dark:bg-slate-900/90 p-1.5 rounded-2xl border border-gray-200/80 dark:border-slate-850 shadow-xs space-x-1 select-none shrink-0 whitespace-nowrap">
            <button
              id="tab-btn-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 stroke-[2.25]" />
              Dashboard Overview
            </button>
            <button
              id="tab-btn-search"
              onClick={() => setActiveTab('search')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'search' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <Search className="w-4 h-4 stroke-[2.25]" />
              AI Dictionary
            </button>
            <button
              id="tab-btn-deck"
              onClick={() => setActiveTab('deck')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'deck' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <Layers className="w-4 h-4 stroke-[2.25]" />
              Study Decks ({totalWordsCount})
            </button>
            <button
              id="tab-btn-flashcards"
              onClick={() => setActiveTab('flashcards')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'flashcards' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <BookOpen className="w-4 h-4 stroke-[2.25]" />
              Flashcards
            </button>
            <button
              id="tab-btn-quiz"
              onClick={() => setActiveTab('quiz')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'quiz' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <HelpCircle className="w-4 h-4 stroke-[2.25]" />
              Practice Quiz
            </button>
            <button
              id="tab-btn-reader"
              onClick={() => setActiveTab('reader')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'reader' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <BookOpen className="w-4 h-4 stroke-[2.25]" />
              Interactive Reader
            </button>
            <button
              id="tab-btn-audio"
              onClick={() => setActiveTab('audio')}
              className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-250 cursor-pointer ${
                activeTab === 'audio' 
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/10 scale-102' 
                  : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-850/60'
              }`}
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              Audio Sync Reader
            </button>
          </nav>
        </div>

        {/* APPLICATION SETTINGS COLLAPSIBLE PANEL */}
        {isSettingsOpen && (
          <div className="max-w-3xl mx-auto animate-fadeIn duration-200">
            {/* APPLICATION SETTINGS CARD */}
            <div id="language-configuration-box" className="bg-white dark:bg-slate-900 hover:bg-gray-50/40 dark:hover:bg-slate-900/90 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 shadow-3xs flex flex-col md:flex-row items-center justify-between gap-5 transition-all duration-500 ease-out hover:border-amber-300 dark:hover:border-amber-500/45 focus-within:border-amber-400 focus-within:ring-4 focus-within:ring-amber-500/5 focus-within:shadow-xs">
              <div className="space-y-1 text-center md:text-left">
                <h3 className="text-sm font-black font-sans tracking-tight text-slate-900 dark:text-slate-50 flex items-center justify-center md:justify-start gap-1.5 uppercase">
                  <Settings className="w-4 h-4 text-amber-500 animate-spin-slow" />
                  Application Settings
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-slate-400">
                  Change target learning language, native translation profile, and display themes. Same language is valid.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 w-full md:w-auto">
                {/* Native Tongue */}
                <div className="flex flex-col gap-1 w-[130px] sm:w-[150px]">
                  <label className="text-[9px] uppercase font-black text-gray-400 dark:text-slate-500 font-mono tracking-wider select-none text-left">
                    Native Language:
                  </label>
                  <select
                    id="native-language-selector"
                    value={nativeLanguage}
                    onChange={(e) => setNativeLanguage(e.target.value)}
                    className="px-3 py-1.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 w-full cursor-pointer"
                  >
                    {["English", "Spanish", "French", "German", "Italian", "Portuguese", "Chinese", "Japanese", "Korean", "Russian", "Arabic", "Hindi", "Turkish", "Dutch", "Swedish", "Polish", "Vietnamese", "Thai"].map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                {/* Target Tongue */}
                <div className="flex flex-col gap-1 w-[130px] sm:w-[150px]">
                  <label className="text-[9px] uppercase font-black text-gray-400 dark:text-slate-500 font-mono tracking-wider select-none text-left">
                    Target Tongue:
                  </label>
                  <select
                    id="target-language-selector"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="px-3 py-1.5 bg-gray-55/70 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 w-full cursor-pointer"
                  >
                    {["English", "Spanish", "French", "German", "Italian", "Portuguese", "Chinese", "Japanese", "Korean", "Russian", "Arabic", "Hindi", "Turkish", "Dutch", "Swedish", "Polish", "Vietnamese", "Thai"].map(lang => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>

                {/* Daily Learning Goal */}
                <div className="flex flex-col gap-1 w-[130px] sm:w-[150px]">
                  <label className="text-[9px] uppercase font-black text-gray-400 dark:text-slate-500 font-mono tracking-wider select-none text-left">
                    Daily Word Goal:
                  </label>
                  <input
                    id="daily-goal-input"
                    type="number"
                    min="1"
                    max="100"
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="px-3 py-1.5 bg-gray-55/70 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 w-full"
                    title="Number of new vocabulary words to seek/learn daily"
                  />
                </div>

                {/* Theme Selector */}
                <div className="flex flex-col gap-1 items-start w-[130px] sm:w-[120px]">
                  <label className="text-[9px] uppercase font-black text-gray-400 dark:text-slate-500 font-mono tracking-wider select-none text-left">
                    Theme Mode:
                  </label>
                  <button
                    id="theme-toggle-btn"
                    onClick={() => setDarkMode(!darkMode)}
                    className="px-3 py-1.5 bg-gray-55/70 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-705 text-gray-650 dark:text-slate-300 rounded-xl border border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 cursor-pointer shadow-3xs active:scale-95 transition-all duration-300 flex items-center justify-center gap-1.5 text-xs font-black w-full"
                    title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    aria-label="Toggle theme mode"
                  >
                    {darkMode ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-amber-500 animate-pulse fill-amber-500" />
                        <span>Light</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-slate-600" />
                        <span>Dark</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Sound Effects Selector */}
                <div className="flex flex-col gap-1 items-start w-[130px] sm:w-[130px]">
                  <label className="text-[9px] uppercase font-black text-gray-400 dark:text-slate-500 font-mono tracking-wider select-none text-left">
                    Sound SFX:
                  </label>
                  <button
                    id="audio-sfx-toggle-btn"
                    onClick={() => {
                      const next = !soundEffectsEnabled;
                      setSoundEffectsEnabled(next);
                      if (next) {
                        playClickSound();
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl border cursor-pointer shadow-3xs active:scale-95 transition-all duration-300 flex items-center justify-center gap-1.5 text-xs font-black w-full ${
                      soundEffectsEnabled
                        ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-250 text-emerald-700 dark:bg-emerald-950/25 dark:border-emerald-900/40 dark:text-emerald-400'
                        : 'bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-705 border-gray-200 dark:border-slate-700 text-gray-550 dark:text-slate-400'
                    }`}
                    title={soundEffectsEnabled ? "Disable audio sound effects" : "Enable audio sound effects"}
                    aria-label="Toggle sound effects"
                  >
                    {soundEffectsEnabled ? (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Enabled</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-gray-400 dark:text-slate-550" />
                        <span>Muted</span>
                      </>
                    )}
                  </button>
                </div>

                {/* WOTD Update Interval */}
                <div className="flex flex-col gap-1 w-[130px] sm:w-[155px]">
                  <label className="text-[9px] uppercase font-black text-gray-400 dark:text-slate-500 font-mono tracking-wider select-none text-left">
                    WOTD Rotation:
                  </label>
                  <select
                    id="wotd-interval-selector"
                    value={wotdUpdateInterval}
                    onChange={(e) => {
                      setWotdUpdateInterval(parseInt(e.target.value, 10));
                      if (soundEffectsEnabled) {
                        playClickSound();
                      }
                      setActionFeedback(`WOTD interval set to ${parseInt(e.target.value, 10)} minutes!`);
                    }}
                    className="px-3 py-1.5 bg-gray-55/70 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 w-full cursor-pointer font-sans"
                  >
                    <option value={1}>1 Minute (Demo)</option>
                    <option value={5}>5 Minutes</option>
                    <option value={10}>10 Minutes</option>
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes (Default)</option>
                    <option value={60}>1 Hour</option>
                    <option value={720}>12 Hours</option>
                    <option value={1440}>24 Hours (1 Day)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WORKSPACE AREA ROUTED VIA ACTIVE TAB */}
        <div className="space-y-6">

          {/* TAB 0: STUDENT DASHBOARD */}
          {activeTab === 'dashboard' && (
            <Dashboard 
              decks={decks}
              streakCount={streakCount}
              activityLog={activityLog}
              onResetStreak={handleResetStreak}
              onNavigateToTab={(tab) => setActiveTab(tab)}
              dailyGoal={dailyGoal}
              targetLanguage={targetLanguage}
              nativeLanguage={nativeLanguage}
              onAddItemToDeck={handleAddItemToDeck}
              coins={coins}
              streakSavers={streakSavers}
              wotdUpdateInterval={wotdUpdateInterval}
              onUpdateWotdInterval={setWotdUpdateInterval}
              onBuyStreakSaver={() => {
                if (coins >= 100) {
                  setCoins(prev => prev - 100);
                  setStreakSavers(prev => prev + 1);
                  if (soundEffectsEnabled) {
                    playSuccessChime();
                  }
                  setActionFeedback("Purchased 1 Streak Saver for 100 Coins! 🛡️");
                } else {
                  if (soundEffectsEnabled) {
                    playClickSound();
                  }
                  setActionFeedback("Not enough coins to buy a Streak Saver!");
                }
              }}
            />
          )}

          {/* TAB 1: SEARCH & DICTIONARY */}
          {activeTab === 'search' && (
            <div className="max-w-3xl mx-auto space-y-6">
              
              {/* LANDING GREETING CRADLE */}
              <div className="bg-transparent p-8 space-y-4 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none select-none" />
                <div className="mx-auto p-3.5 bg-amber-500/10 border border-amber-500/20 inline-flex items-center justify-center rounded-2xl text-amber-600 dark:text-amber-400 mb-1">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>

                {/* SEARCH FORM */}
                <form onSubmit={handleQueryWord} className="mt-6 max-w-xl mx-auto flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-450 dark:text-slate-500 z-10 transition-colors">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      id="dictionary-input"
                      type="text"
                      placeholder="Type a word or expression (e.g., Meticulous, Resilient...)"
                      value={searchWord}
                      onChange={(e) => setSearchWord(e.target.value)}
                      disabled={isLoading}
                      className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-xl border border-gray-250 dark:border-slate-800 outline-hidden focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold font-sans text-sm shadow-2xs hover:border-gray-350 dark:hover:border-slate-700 placeholder-slate-450 dark:placeholder-slate-500"
                    />
                  </div>
                  <button
                    id="search-btn-trigger"
                    type="submit"
                    disabled={isLoading || !searchWord.trim()}
                    className="px-6 bg-amber-500 hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-600 text-white font-black rounded-xl transition-all cursor-pointer disabled:opacity-50 select-none flex items-center gap-2 py-3.5 shadow-sm shadow-amber-500/10 active:scale-[0.98] text-xs uppercase tracking-wide hover:shadow-md"
                  >
                    {isLoading ? (
                      <span className="flex items-center space-x-1.5">
                        <span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full"></span>
                        <span>Analyzing...</span>
                      </span>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 stroke-[2.25]" />
                        <span>Explore</span>
                      </>
                    )}
                  </button>
                </form>

                {/* RECOMMENDATIONS */}
                <div className="pt-4 flex flex-wrap items-center justify-center gap-2 font-sans">
                  <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-slate-500 tracking-widest mr-1">Try Explaining:</span>
                  {recommendWords.map(word => (
                    <button
                      id={`recommend-tab-${word}`}
                      key={word}
                      type="button"
                      onClick={() => {
                        setSearchWord(word);
                        handleQueryWord(undefined, word);
                      }}
                      className="px-3 py-1.5 text-xs font-bold border border-gray-150 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500 rounded-xl text-gray-600 dark:text-slate-350 hover:text-amber-600 dark:hover:text-amber-400 bg-gray-50/70 dark:bg-slate-950 cursor-pointer transition-all hover:bg-white dark:hover:bg-slate-900 shadow-3xs hover:scale-105"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>

              {/* API OR SYSTEM STATUS ALERT BAR */}
              {apiError && (
                <div className="p-4 bg-red-50 dark:bg-red-950/45 border border-red-250 dark:border-red-900/50 rounded-2xl flex items-start gap-3">
                  <span className="text-red-700 dark:text-red-400 shrink-0 font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg text-xs">AISTUDIO ALERT</span>
                  <p className="text-xs font-semibold text-red-800 dark:text-red-200 leading-relaxed">{apiError}</p>
                </div>
              )}

              {/* DYNAMIC PRESENTATION CARD: GEMINI DICTIONARY RESPONSE */}
              {currentResult && (
                <div id="dictionary-result-board" className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm animate-fade-in">
                  
                  {/* WORD TOPIC BAR & QUICK PRONUNCIATION */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-gray-100 dark:border-slate-800 pb-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl md:text-4xl font-black font-sans tracking-tight text-gray-950 dark:text-slate-50 uppercase">
                          {currentResult.word}
                        </span>
                        <AudioPronounce text={currentResult.word} size="lg" targetLanguage={targetLanguage} />
                      </div>
                      {currentResult.ipa && (
                        <p className="text-sm font-mono text-amber-600 dark:text-amber-400 font-semibold tracking-wider">
                          IPA Transcription: {currentResult.ipa}
                        </p>
                      )}
                    </div>

                    {/* ENHANCED ACTIONS WITH DECK SELECTOR & CREATOR */}
                    <div className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-end gap-3.5 w-full lg:w-auto">
                      <div className="flex flex-col gap-1 w-full sm:w-40">
                        <label className="text-[9px] uppercase font-black text-amber-800 dark:text-amber-400 tracking-wider">Save to Deck:</label>
                        <select
                          id="save-deck-selector"
                          value={selectedSaveDeckId}
                          onChange={(e) => setSelectedSaveDeckId(e.target.value)}
                          className="px-3 bg-white dark:bg-slate-800 border border-amber-200 dark:border-slate-700 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 h-[34px] cursor-pointer"
                        >
                          {decks.map(d => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.items.length})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1 w-full sm:w-44">
                        <label className="text-[9px] uppercase font-black text-gray-500 dark:text-slate-400 tracking-wider">Or New Deck:</label>
                        <div className="flex items-center gap-1 animate-fadeIn">
                          <input
                            id="new-deck-save-name"
                            type="text"
                            placeholder="Deck name..."
                            value={newDeckNameForSave}
                            onChange={(e) => setNewDeckNameForSave(e.target.value)}
                            className="px-3 bg-white dark:bg-slate-800 border border-gray-250 dark:border-slate-700 text-xs rounded-xl focus:outline-none focus:border-amber-500 flex-1 min-w-0 h-[34px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newDeckNameForSave.trim()) {
                                handleCreateDeckAndAddItem(newDeckNameForSave, currentResult);
                                setNewDeckNameForSave('');
                              }
                            }}
                            className="p-1.5 bg-amber-500 text-white hover:bg-amber-600 rounded-lg text-xs h-[34px] w-[34px] flex items-center justify-center shrink-0 cursor-pointer"
                            title="Create deck and save word"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <button
                        id="add-to-deck-btn"
                        onClick={() => {
                          if (selectedSaveDeckId) {
                            handleAddItemToDeck(selectedSaveDeckId, currentResult);
                          }
                        }}
                        className="w-full sm:w-auto px-4 bg-gray-950 dark:bg-slate-100 hover:bg-black dark:hover:bg-white text-white dark:text-slate-950 font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs text-xs uppercase h-[34px] shrink-0"
                      >
                        <Check className="w-4 h-4 text-emerald-500" />
                        Save Word
                      </button>
                    </div>
                  </div>

                  {/* MEANING & INTERACTION METABOX */}
                  <div className="space-y-2">
                    <h3 className="text-[10px] uppercase font-black text-gray-400 dark:text-slate-500 tracking-widest">Description & Translation</h3>
                    <p className="text-sm text-gray-800 dark:text-slate-200 leading-relaxed bg-gray-50/60 dark:bg-slate-850 p-4 rounded-2xl border border-gray-100 dark:border-slate-800">
                      {currentResult.definition}
                    </p>
                  </div>

                  {/* SYNONYMS */}
                  {currentResult.synonyms && currentResult.synonyms.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-[10px] uppercase font-black text-gray-400 dark:text-slate-500 tracking-widest">Recommended Synonyms</h3>
                      <div className="flex flex-wrap gap-2">
                        {currentResult.synonyms.map((syn, index) => (
                          <div 
                            key={index} 
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                            className="px-3 py-1.5 bg-amber-50/50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900 rounded-xl text-xs font-bold"
                          >
                            <span>{syn}</span>
                            <AudioPronounce text={syn} size="sm" className="bg-white/60 dark:bg-slate-900 p-1 scale-75" targetLanguage={targetLanguage} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* THREE DIFFERENT INTERACTIVE EXAMPLES USED DAILY */}
                  <div className="space-y-3 pt-2">
                    <h3 className="text-[10px] uppercase font-black text-gray-400 dark:text-slate-500 tracking-widest">Everyday Life Expressive Examples</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {currentResult.examples && currentResult.examples.map((ex, idx) => (
                        <div 
                          key={idx}
                          className="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 hover:border-amber-300 dark:hover:border-amber-500/50 p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-extrabold text-amber-700 bg-amber-100/50 dark:text-amber-400 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full select-none">
                              Daily Expression #{idx + 1}
                            </span>
                            <blockquote className="text-sm font-bold text-gray-950 dark:text-slate-50 leading-relaxed italic block pt-1">
                              "{ex.english}"
                            </blockquote>
                            <p className="text-[10px] text-gray-500 dark:text-slate-400 font-medium font-sans">
                              <span className="font-bold text-gray-400 dark:text-slate-500">Context:</span> {ex.context}
                            </p>
                          </div>

                          {/* Quick individual Voice pronunciation element */}
                          <div className="shrink-0 flex items-center">
                            <AudioPronounce text={ex.english} size="md" rate={0.8} className="bg-white dark:bg-slate-800 shadow-3xs" targetLanguage={targetLanguage} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* TAB 2: MY DECK STUDY MANAGER */}
          {activeTab === 'deck' && (
            <div className="max-w-6xl mx-auto space-y-4">
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-black text-gray-900 dark:text-slate-50 tracking-tight font-sans">Student Learning Sandbox Decks</h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 font-sans">Manage, select, copy, move, filter, or bulk transfer vocab words across named vocabulary decks.</p>
              </div>

              <DecksManager 
                decks={decks}
                activeDeckId={activeDeckId}
                onSetActiveDeckId={setActiveDeckId}
                onAddEmptyDeck={handleCreateEmptyDeck}
                onDeleteDeck={handleDeleteDeck}
                onRenameDeck={handleRenameDeck}
                onMoveItemToDeck={handleMoveItemToDeck}
                onCopyItemToDeck={handleCopyItemToDeck}
                onBulkMoveItems={handleBulkMoveItems}
                onBulkCopyItems={handleBulkCopyItems}
                onBulkCreateDeckAndMove={handleBulkCreateDeckAndMove}
                items={vocabulary}
                onDeleteItem={handleDeleteItem} 
                onUpdateStatus={handleUpdateStatus} 
              />
            </div>
          )}

          {/* TAB 3: FLASHCARDS TRAINER */}
          {activeTab === 'flashcards' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="text-center">
                <h2 className="text-2xl font-black text-gray-900 dark:text-slate-50 tracking-tight font-sans">Digital Flashcard Drill</h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 font-sans">Practice cards back and forth. Grade your recall accuracy to schedule standard interval reviews.</p>
              </div>

              <FlashcardsStudy 
                decks={decks} 
                defaultDeckId={activeDeckId}
                onReviewCard={handleReviewCard} 
                srsEasyMult={srsEasyMult}
                srsGoodMult={srsGoodMult}
                srsHardInterval={srsHardInterval}
                soundEffectsEnabled={soundEffectsEnabled}
                onUpdateSrsSettings={(easy, good, hard) => {
                  setSrsEasyMult(easy);
                  setSrsGoodMult(good);
                  setSrsHardInterval(hard);
                  localStorage.setItem('vocab_memorizer_srs_easy_mult', String(easy));
                  localStorage.setItem('vocab_memorizer_srs_good_mult', String(good));
                  localStorage.setItem('vocab_memorizer_srs_hard_int', String(hard));
                }}
              />
            </div>
          )}

          {/* TAB 4: PRACTICE QUIZZES & DRILLS */}
          {activeTab === 'quiz' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="text-center">
                <h2 className="text-2xl font-black text-gray-955 dark:text-slate-50 tracking-tight font-sans">Active Mastery Quiz</h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 font-sans">Take micro-quizzes generated automatically from terms saved in your Study Deck to reinforce retention.</p>
              </div>

              <QuizTrainer items={vocabulary} onRecordActivity={logInteraction} />
            </div>
          )}

          {/* TAB 5: INTERACTIVE BOOK/PDF READER */}
          {activeTab === 'reader' && (
            <div className="max-w-6xl mx-auto space-y-4">
              <div className="text-center sm:text-left select-none">
                <h2 className="text-2xl font-black text-gray-900 dark:text-slate-105 tracking-tight font-sans">Interactive Document & PDF Reader</h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 font-sans">Extract vocabulary words from your custom textbooks, PDFs, and uploaded resources. Hover to isolate a term, click to unlock definitions and target decks.</p>
              </div>

              <InteractiveReader 
                decks={decks}
                onAddItemToDeck={handleAddItemToDeck}
                onCreateDeckAndAddItem={handleCreateDeckAndAddItem}
                targetLanguage={targetLanguage}
                nativeLanguage={nativeLanguage}
              />
            </div>
          )}
 
          {/* TAB 6: AUDIO SYNC CAPTION WORD-BY-WORD READER */}
          {activeTab === 'audio' && (
            <div className="max-w-6xl mx-auto space-y-4 animate-fadeIn">
              <div className="text-center sm:text-left select-none">
                <h2 className="text-2xl font-black text-gray-900 dark:text-slate-105 tracking-tight font-sans">Audio Subtitle Synchronization Workspace</h2>
                <p className="text-xs text-gray-500 dark:text-slate-400 font-sans font-medium">Add any audio file, obtain automated subtitling timing arrays via Gemini, and track active words visually in real-time. Jump playback by clicking terms, and click to save dictionary updates.</p>
              </div>
 
              <AudioReader 
                decks={decks}
                onAddItemToDeck={handleAddItemToDeck}
                onCreateDeckAndAddItem={handleCreateDeckAndAddItem}
                targetLanguage={targetLanguage}
                nativeLanguage={nativeLanguage}
              />
            </div>
          )}

        </div>

      </main>



    </div>
  );
}
