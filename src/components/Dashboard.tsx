import React from 'react';
import { 
  Flame, 
  Layers, 
  Award, 
  Zap, 
  BookOpen, 
  Calendar, 
  Trophy, 
  Target, 
  Shield, 
  Sparkles, 
  Crown, 
  Medal, 
  Lock, 
  Unlock, 
  HelpCircle,
  Info,
  Star,
  Brain,
  TrendingUp,
  Activity,
  Plus,
  CheckCircle,
  Volume2,
  Coins
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { VocabularyItem, Deck, MasteryStatus, WordDetails } from '../types';
import AudioPronounce from './AudioPronounce';

interface DashboardProps {
  decks: Deck[];
  streakCount: number;
  activityLog: Record<string, number>;
  onResetStreak: () => void;
  onNavigateToTab: (tab: 'search' | 'deck' | 'flashcards' | 'quiz' | 'reader' | 'audio') => void;
  dailyGoal?: number;
  targetLanguage?: string;
  nativeLanguage?: string;
  onAddItemToDeck?: (deckId: string, wordDetails: WordDetails) => void;
  coins?: number;
  streakSavers?: number;
  onBuyStreakSaver?: () => void;
  wotdUpdateInterval?: number;
  onUpdateWotdInterval?: (minutes: number) => void;
}

// Badge definition
interface DashboardBadge {
  id: string;
  name: string;
  description: string;
  requirementText: string;
  type: 'wordCount' | 'mastery' | 'streak';
  threshold: number;
}

const BADGES_CONFIG: DashboardBadge[] = [
  {
    id: 'word-1',
    name: 'Vocabulary Seed',
    description: 'Began your vocabulary conquest by saving your first word.',
    requirementText: 'Save 1 vocabulary word',
    type: 'wordCount',
    threshold: 1,
  },
  {
    id: 'word-15',
    name: 'Word Explorer',
    description: 'Investigating deeper linguistic horizons with 15+ active items.',
    requirementText: 'Save 15 vocabulary words',
    type: 'wordCount',
    threshold: 15,
  },
  {
    id: 'word-50',
    name: 'Walking Dictionary',
    description: 'Achieved elite lexicographer rank with 50+ total vocabulary words.',
    requirementText: 'Save 50 vocabulary words',
    type: 'wordCount',
    threshold: 50,
  },
  {
    id: 'master-1',
    name: 'First Spark of Genius',
    description: 'Unlocked permanent long-term memory for your first word!',
    requirementText: 'Master 1 vocabulary word',
    type: 'mastery',
    threshold: 1,
  },
  {
    id: 'master-15',
    name: 'Linguistic Grandmaster',
    description: 'Unlocked supreme retention for 15+ complex terms.',
    requirementText: 'Master 15 vocabulary words',
    type: 'mastery',
    threshold: 15,
  },
  {
    id: 'streak-3',
    name: 'Habit Initiate',
    description: 'Sparked study consistency for 3 continuous days.',
    requirementText: '3-Day active study streak',
    type: 'streak',
    threshold: 3,
  },
  {
    id: 'streak-7',
    name: 'Weekly Warrior',
    description: 'Cemented learning pathways with a flawless 7-day study streak!',
    requirementText: '7-Day active study streak',
    type: 'streak',
    threshold: 7,
  },
  {
    id: 'streak-30',
    name: 'Linguistic Zenith',
    description: 'Attained zenith habit status with an incredible 30-day continuous loop.',
    requirementText: '30-Day active study streak',
    type: 'streak',
    threshold: 30,
  }
];

const WORD_OF_THE_DAY_CATALOG: Record<string, WordDetails[]> = {
  English: [
    {
      word: "Serendipity",
      ipa: "/ˌsɛrənˈdɪpəti/",
      definition: "The occurrence of events by chance in a happy or beneficial way; finding valuable things when not looking for them.",
      synonyms: ["providence", "fluke", "fortune", "coincidence"],
      examples: [
        { english: "We found the charming little cafe by pure serendipity while looking for a bookstore.", context: "We found the charming cafe by pure luck." }
      ],
      targetLanguage: "English",
      nativeLanguage: "English"
    },
    {
      word: "Quintessential",
      ipa: "/ˌkwɪntɪˈsɛnʃl/",
      definition: "Representing the most perfect or typical example of a quality or class.",
      synonyms: ["exemplary", "ultimate", "classic", "consummate"],
      examples: [
        { english: "A warm cup of tea on a rainy afternoon is the quintessential cozy experience.", context: "Tea represents the ultimate cozy feeling." }
      ],
      targetLanguage: "English",
      nativeLanguage: "English"
    },
    {
      word: "Ephemeral",
      ipa: "/ɪˈfɛmərəl/",
      definition: "Lasting for a very short, fleeting duration of time.",
      synonyms: ["transient", "fleeting", "evanescent", "temporary"],
      examples: [
        { english: "The beauty of cherry blossoms is ephemeral, lasting only a few precious days.", context: "Cherry blossoms bloom briefly." }
      ],
      targetLanguage: "English",
      nativeLanguage: "English"
    },
    {
      word: "Resilience",
      ipa: "/rɪˈzɪliəns/",
      definition: "The capacity to recover quickly from difficulties; mental or physical toughness and adaptability.",
      synonyms: ["grit", "stamina", "adaptability", "fortitude"],
      examples: [
        { english: "Showing resilience in times of adversity helps us grow into stronger individuals.", context: "Grit helps us navigate and grow through struggle." }
      ],
      targetLanguage: "English",
      nativeLanguage: "English"
    },
    {
      word: "Luminous",
      ipa: "/ˈluːmɪnəs/",
      definition: "Full of or shedding light; bright or shining, especially in dark surroundings.",
      synonyms: ["radiant", "beaming", "glowing", "vivid"],
      examples: [
        { english: "The sky was filled with luminous stars reflecting on the peaceful lake.", context: "Stars were glowing brightly above the lake." }
      ],
      targetLanguage: "English",
      nativeLanguage: "English"
    }
  ],
  Spanish: [
    {
      word: "Serendipia",
      ipa: "/se.ɾenˈdi.pja/",
      definition: "Hallazgo afortunado e inesperado que se produce cuando se está buscando otra cosa distinta.",
      synonyms: ["casualidad", "chiripa", "fortuna", "azar"],
      examples: [
        { english: "We found the old book by pure serendipity. (Descubrimos el libro por pura serendipia.)", context: "Hallazgo casual y afortunado." }
      ],
      targetLanguage: "Spanish",
      nativeLanguage: "English"
    },
    {
      word: "Efímero",
      ipa: "/eˈfi.me.ɾo/",
      definition: "Aquello que dura un período de tiempo muy breve, pasajero o fugaz.",
      synonyms: ["fugaz", "pasajero", "breve", "transitorio"],
      examples: [
        { english: "Monarch butterfly life is ephemeral. (La vida de la mariposa monarca es efímera.)", context: "Dura muy poco tiempo." }
      ],
      targetLanguage: "Spanish",
      nativeLanguage: "English"
    },
    {
      word: "Resiliencia",
      ipa: "/re.siˈljen.sja/",
      definition: "Capacidad de adaptación o recuperación frente a situaciones o experiencias adversas.",
      synonyms: ["fortaleza", "adaptabilidad", "entereza", "fuerza"],
      examples: [
        { english: "Her emotional resilience pulled her through hard times. (Su resiliencia emocional la sacó de momentos difíciles.)", context: "Adaptarse y superar el daño." }
      ],
      targetLanguage: "Spanish",
      nativeLanguage: "English"
    },
    {
      word: "Sempiterno",
      ipa: "/sem.piˈteɾ.no/",
      definition: "Que durará para siempre; que, habiendo tenido principio, nunca tendrá fin.",
      synonyms: ["eterno", "perpetuo", "inmortal", "continuo"],
      examples: [
        { english: "The sempiternal snows of the high summits. (Las sempiternas nieves de las cumbres.)", context: "Hielo perpetuo." }
      ],
      targetLanguage: "Spanish",
      nativeLanguage: "English"
    },
    {
      word: "Ataraxia",
      ipa: "/a.taˈɾak.sja/",
      definition: "Estado de imperturbabilidad o tranquilidad espiritual que no se deja turbar por ningún temor o pasión.",
      synonyms: ["serenidad", "tranquilidad", "paz", "quietud"],
      examples: [
        { english: "Meditation acts as a gateway to absolute ataraxia. (La meditación sirve de portal hacia la ataraxia absoluta.)", context: "Consigue quietud mental profunda." }
      ],
      targetLanguage: "Spanish",
      nativeLanguage: "English"
    }
  ],
  French: [
    {
      word: "Éphémère",
      ipa: "/e.fe.mɛʁ/",
      definition: "Qui ne dure qu'un jour, qui a une durée très courte, passagère ou transitoire.",
      synonyms: ["passager", "fugitif", "transitoire", "fugace"],
      examples: [
        { english: "The morning dew is an ephemeral beauty. (La rosée du matin est une beauté éphémère.)", context: "Moisture evaporates quickly." }
      ],
      targetLanguage: "French",
      nativeLanguage: "English"
    },
    {
      word: "Sérénité",
      ipa: "/se.ʁe.ni.te/",
      definition: "État de calme général, de tranquillité d'esprit, d'absence de trouble ou de stress.",
      synonyms: ["calme", "paix", "tranquillité", "quiétude"],
      examples: [
        { english: "Watching the forest brings profound serenity. (Regarder la forêt procure une profonde sérénité.)", context: "Peace of mind absolute." }
      ],
      targetLanguage: "French",
      nativeLanguage: "English"
    },
    {
      word: "Bienveillance",
      ipa: "/bjɛ̃.vɛ.jɑ̃s/",
      definition: "Disposition d'esprit favorable à l'égard de quelqu'un; gentillesse attentive et bon coeur.",
      synonyms: ["gentillesse", "bonté", "sympathie", "altruisme"],
      examples: [
        { english: "He treated the newcomers with sincere kindness. (Il a traité les nouveaux venus avec une bienveillance sincère.)", context: "Generous attention." }
      ],
      targetLanguage: "French",
      nativeLanguage: "English"
    },
    {
      word: "Flâner",
      ipa: "/flɑ.ne/",
      definition: "Se promener sans but précis, au hasard, en s'arrêtant pour observer le rythme de la ville.",
      synonyms: ["se balader", "errer", "muser", "flânocher"],
      examples: [
        { english: "I love to wander down historical streets. (J'adore flâner dans les rues historiques.)", context: "Walking leisurely without destination." }
      ],
      targetLanguage: "French",
      nativeLanguage: "English"
    }
  ],
  German: [
    {
      word: "Sehnsucht",
      ipa: "/ˈzeːnˌzʊxt/",
      definition: "Ein schmerzliches, aber auch schönes Gefühl des intensiven Verlangens nach etwas Fernem oder Unerreichbarem.",
      synonyms: ["Heimweh", "Verlangen", "Begehren", "Fernweh"],
      examples: [
        { english: "They were filled with longing for their home village. (Sie waren von tiefer Sehnsucht nach ihrem Heimatdorf erfüllt.)", context: "Emotional desire for home." }
      ],
      targetLanguage: "German",
      nativeLanguage: "English"
    },
    {
      word: "Gemütlichkeit",
      ipa: "/ɡəˈmyːtlɪçkaɪt/",
      definition: "Zustand oder Gefühl von Behaglichkeit, Wärme, Wohlbefinden und entspannter Atmosphäre.",
      synonyms: ["Behaglichkeit", "Wärme", "Ruhe", "Kuscheligkeit"],
      examples: [
        { english: "We enjoyed the absolute coziness of the cabin. (Wir genossen die absolute Gemütlichkeit der Hütte.)", context: "Warm fireplace comfort." }
      ],
      targetLanguage: "German",
      nativeLanguage: "English"
    },
    {
      word: "Wanderlust",
      ipa: "/ˈvandəlust/",
      definition: "Die starke innere Sehnsucht, zu wandern, zu reisen und die weite Welt aktiv zu erkunden.",
      synonyms: ["Reiselust", "Fernweh", "Reisedrang"],
      examples: [
        { english: "Spring always arouses my strong wanderlust. (Der Frühling weckt immer meine starke Wanderlust.)", context: "Desire to explore the wide world." }
      ],
      targetLanguage: "German",
      nativeLanguage: "English"
    }
  ],
  Italian: [
    {
      word: "Sprezzatura",
      ipa: "/sprettsaˈtura/",
      definition: "Atteggiamento di disinvoltura ed eleganza studiata nel fare cose estremamente difficili senza alcuno sforzo apparente.",
      synonyms: ["disinvoltura", "eleganza", "noncuranza"],
      examples: [
        { english: "He managed the complex situation with total sprezzatura. (Ha gestito la complessa situazione con totale sprezzatura.)", context: "Doing hard things looking easy." }
      ],
      targetLanguage: "Italian",
      nativeLanguage: "English"
    },
    {
      word: "Crepuscolo",
      ipa: "/kreˈpuskolo/",
      definition: "La luce soffusa e dorata che precede il sorgere del sole o segue immediatamente il suo tramonto.",
      synonyms: ["tramonto", "alba", "aurora", "penombra"],
      examples: [
        { english: "Walking through Venice at twilight is magical. (Camminare per Venezia al crepuscolo è magico.)", context: "Beautiful romantic dark." }
      ],
      targetLanguage: "Italian",
      nativeLanguage: "English"
    }
  ]
};

export default function Dashboard({ 
  decks, 
  streakCount, 
  activityLog, 
  onResetStreak,
  onNavigateToTab,
  dailyGoal,
  targetLanguage = "English",
  nativeLanguage = "English",
  onAddItemToDeck,
  coins = 0,
  streakSavers = 0,
  onBuyStreakSaver,
  wotdUpdateInterval = 30,
  onUpdateWotdInterval
}: DashboardProps) {

  // Selected Save target deck ID for adding the Word of the Day to active inventory
  const [wotdSaveDeckId, setWotdSaveDeckId] = React.useState<string>(decks[0]?.id || '');

  // Synchronize wotdSaveDeckId to prevent empty select references
  React.useEffect(() => {
    if (decks.length > 0 && !wotdSaveDeckId) {
      setWotdSaveDeckId(decks[0].id);
    }
  }, [decks, wotdSaveDeckId]);

  // Select Word of the Day based on active target language and chosen update interval
  const [wordOfTheDay, setWordOfTheDay] = React.useState<WordDetails>(() => {
    const activeList = WORD_OF_THE_DAY_CATALOG[targetLanguage] || WORD_OF_THE_DAY_CATALOG["English"];
    const intervalMs = wotdUpdateInterval * 60 * 1000;
    const currentBucket = Math.floor(Date.now() / intervalMs);
    const index = currentBucket % activeList.length;
    return activeList[index];
  });

  // Keep word updated reactively based on interval/language
  React.useEffect(() => {
    const updateWord = () => {
      const activeList = WORD_OF_THE_DAY_CATALOG[targetLanguage] || WORD_OF_THE_DAY_CATALOG["English"];
      if (!activeList || activeList.length === 0) return;
      const intervalMs = wotdUpdateInterval * 60 * 1000;
      const currentBucket = Math.floor(Date.now() / intervalMs);
      const index = currentBucket % activeList.length;
      setWordOfTheDay(activeList[index]);
    };

    updateWord();
    const intervalId = setInterval(updateWord, 1000);
    return () => clearInterval(intervalId);
  }, [targetLanguage, wotdUpdateInterval]);

  // Check if today's word is already in the student's inventory across all decks
  const checkAlreadySaved = () => {
    for (const d of decks) {
      const match = d.items.find(item => item.word.toLowerCase().trim() === wordOfTheDay.word.toLowerCase().trim());
      if (match) {
        return { isSaved: true, deckName: d.name };
      }
    }
    return { isSaved: false, deckName: "" };
  };

  const savedStatus = checkAlreadySaved();

  // Live ticker countdown to next word rotation
  const [secondsLeft, setSecondsLeft] = React.useState<number>(0);

  React.useEffect(() => {
    const calculateSecondsLeft = () => {
      const intervalMs = wotdUpdateInterval * 60 * 1000;
      const nowMs = Date.now();
      const nextUpdateMs = (Math.floor(nowMs / intervalMs) + 1) * intervalMs;
      const diffMs = nextUpdateMs - nowMs;
      setSecondsLeft(Math.max(0, Math.floor(diffMs / 1000)));
    };

    calculateSecondsLeft();
    const interval = setInterval(calculateSecondsLeft, 1000);
    return () => clearInterval(interval);
  }, [wotdUpdateInterval]);

  const formatCountdown = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    
    const parts = [];
    if (h > 0) parts.push(`${h}h`);
    if (m > 0 || h > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);
    
    return parts.join(' ');
  };

  // Flatten vocabulary items
  const allItems = decks.flatMap(d => d.items);
  
  // Deduped counts
  const uniqueItemsMap = new Map<string, VocabularyItem>();
  allItems.forEach(item => {
    const key = item.word.toLowerCase().trim();
    const existing = uniqueItemsMap.get(key);
    if (!existing || (item.status === 'Mastered' && existing.status !== 'Mastered')) {
      uniqueItemsMap.set(key, item);
    }
  });

  const totalWords = uniqueItemsMap.size;

  // Spaced Repetition memory retention projection generator
  const [projectionDays, setProjectionDays] = React.useState<14 | 30>(14);

  const getRetentionSimulationData = () => {
    const list = Array.from(uniqueItemsMap.values());
    
    // Default demo data if user has no vocabulary items yet
    if (list.length === 0) {
      const data = [];
      for (let day = 0; day <= projectionDays; day++) {
        // Without reviews: exponential decay from 95% down to ~35%
        const noReview = Math.round(95 * Math.pow(0.94, day));
        // With reviews: saw-tooth curve hovering high (90% - 98%)
        const srsDay = day % 4;
        const withReview = Math.round(98 - (srsDay * 2) - (day * 0.1));
        data.push({
          day: `D+${day}`,
          dayNum: day,
          noReview,
          withReview,
          dueCount: day === 0 ? 0 : day % 3 === 0 ? 3 : 1
        });
      }
      return { data, isDemo: true };
    }

    const now = new Date();
    const data = [];

    // Initialize list states for the "With Review" dynamic daily step-by-step simulator
    const simItems = list.map(item => {
      let d_elapsed = 0;
      if (item.lastReviewedAt) {
        const last = new Date(item.lastReviewedAt);
        const diffTime = now.getTime() - last.getTime();
        d_elapsed = Math.max(0, diffTime / (1000 * 60 * 60 * 24));
      } else {
        // Never reviewed: treated as overdue
        d_elapsed = item.interval * 1.25;
      }
      return {
        word: item.word,
        interval: Math.max(1, item.interval),
        elapsed: d_elapsed,
        simElapsed: d_elapsed // mutable simulation elapsed for srs-active
      };
    });

    for (let day = 0; day <= projectionDays; day++) {
      let sumNoReview = 0;
      let sumWithReview = 0;
      let dueOnDay = 0;

      simItems.forEach(item => {
        // Curve 1: Status Quo (No reviews, infinite decay)
        const currentElapsedNoReview = item.elapsed + day;
        const decayPower = currentElapsedNoReview / item.interval;
        const retentionNoReview = Math.min(100, Math.max(5, 100 * Math.pow(0.9, decayPower)));
        sumNoReview += retentionNoReview;

        // Curve 2: Spaced Repetition (Daily studying)
        // Check if the item is due today in the simulation
        if (item.simElapsed >= item.interval) {
          dueOnDay++;
          // Reset simulated elapsed days to 0 as they review
          item.simElapsed = 0;
        }

        const retentionWithReview = Math.min(100, Math.max(5, 100 * Math.pow(0.9, item.simElapsed / item.interval)));
        sumWithReview += retentionWithReview;

        // Progress simulation state by 1 day for tomorrow
        item.simElapsed += 1;
      });

      data.push({
        day: day === 0 ? 'Today' : `D+${day}`,
        dayNum: day,
        noReview: Math.round(sumNoReview / list.length),
        withReview: Math.round(sumWithReview / list.length),
        dueCount: dueOnDay
      });
    }

    return { data, isDemo: false };
  };

  const { data: simulationData, isDemo: isSimulationDemo } = getRetentionSimulationData();

  const predictedRetentionToday = simulationData[0]?.noReview || 100;
  const predictedRetentionEndNoReview = simulationData[projectionDays]?.noReview || 50;
  const predictedRetentionEndWithReview = simulationData[projectionDays]?.withReview || 95;
  const daysToCriticalForgetting = simulationData.find(d => d.noReview < 60)?.dayNum;
  const masteredItems = Array.from(uniqueItemsMap.values()).filter(i => i.status === 'Mastered');
  const learningItems = Array.from(uniqueItemsMap.values()).filter(i => i.status === 'Learning');
  const newItems = Array.from(uniqueItemsMap.values()).filter(i => i.status === 'New');

  const masteredCount = masteredItems.length;
  const learningCount = learningItems.length;
  const newCount = newItems.length;

  // Calculat daily goal progress
  const wordsAddedToday = Array.from(uniqueItemsMap.values()).filter(item => {
    if (!item.addedAt) return false;
    try {
      return new Date(item.addedAt).toDateString() === new Date().toDateString();
    } catch {
      return false;
    }
  }).length;

  const resolvedDailyGoal = dailyGoal || 5;
  const goalProgressPercent = Math.min(100, Math.round((wordsAddedToday / resolvedDailyGoal) * 100));

  // Calculat XP system: 50 XP per unique word, 10 XP per logged daily interaction
  const totalInteractions = Object.values(activityLog).reduce((acc, curr) => acc + curr, 0);
  const totalXp = (totalWords * 50) + (totalInteractions * 12);

  // Level thresholds configuration
  // Level 1: 0 - 250 XP
  // Level 2: 251 - 600 XP
  // Level 3: 601 - 1200 XP
  // Level 4: 1201 - 2200 XP
  // Level 5: 2201 - 3800 XP
  // Level 6: 3801 - 6000 XP
  // Level 7: 6001+ XP
  const lThresholds = [250, 600, 1200, 2200, 3800, 6000, 10000];
  const getLevelAndProgress = (xp: number) => {
    let level = 1;
    let rankName = 'Apprentice';
    let currentLevelMin = 0;
    let currentLevelMax = lThresholds[0];

    for (let i = 0; i < lThresholds.length; i++) {
      if (xp > lThresholds[i]) {
        level = i + 2;
        currentLevelMin = lThresholds[i];
        currentLevelMax = lThresholds[i + 1] || (lThresholds[i] * 2);
      } else {
        break;
      }
    }

    // Assign dynamic ranks based on level or XP thresholds
    if (xp < 500) {
      rankName = 'Apprentice of Letters';
    } else if (xp < 1500) {
      rankName = 'Linguistic Pathfounder';
    } else if (xp < 3000) {
      rankName = 'Knowledge Architect';
    } else if (xp < 6000) {
      rankName = 'Lexicon Conqueror';
    } else {
      rankName = 'Grand Scholar';
    }

    const range = currentLevelMax - currentLevelMin;
    const progress = xp - currentLevelMin;
    const percentage = Math.min(100, Math.max(0, Math.floor((progress * 100) / range)));

    return { level, rankName, percentage, min: currentLevelMin, max: currentLevelMax };
  };

  const { level, rankName, percentage, max: levelMax } = getLevelAndProgress(totalXp);

  // Spaced repetition due indexer
  const computeDueCount = () => {
    const now = new Date();
    let count = 0;
    Array.from(uniqueItemsMap.values()).forEach(item => {
      if (!item.lastReviewedAt) {
        count++; // never reviewed is due
      } else {
        const last = new Date(item.lastReviewedAt);
        const diffTime = now.getTime() - last.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        if (diffDays >= item.interval) {
          count++;
        }
      }
    });
    return count;
  };
  const dueReviewsCount = computeDueCount();

  // Average retention interval (how long words stay in memory interval)
  const getAvgInterval = () => {
    const list = Array.from(uniqueItemsMap.values());
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, curr) => acc + (curr.interval || 1), 0);
    return Math.round((sum / list.length) * 10) / 10;
  };

  // Average recall difficulty multiplier (retention ease)
  const getAvgEase = () => {
    const list = Array.from(uniqueItemsMap.values());
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, curr) => acc + (curr.ease || 2.5), 0);
    return Math.round((sum / list.length) * 100) / 100;
  };

  const avgInterval = getAvgInterval();
  const avgEase = getAvgEase();

  // Consistence Rank Flame Level Generator
  const getStreakRank = (streak: number) => {
    if (streak <= 1) {
      return {
        title: "Spark Initiate",
        emoji: "🪵",
        color: "text-amber-500",
        bg: "bg-amber-500/10",
        glow: "shadow-amber-500/10",
        desc: "Initial learning spark is alive. Maintain consecutive reviews to build fuel!"
      };
    } else if (streak <= 4) {
      return {
        title: "Flame Keeper",
        emoji: "🔥",
        color: "text-orange-500",
        bg: "bg-orange-500/10",
        glow: "shadow-orange-500/20",
        desc: "Consistent rhythm identified. Your cognitive furnace is roaring!"
      };
    } else if (streak <= 8) {
      return {
        title: "Kindle Master",
        emoji: "⚡",
        color: "text-yellow-600 dark:text-yellow-400",
        bg: "bg-yellow-500/10",
        glow: "shadow-yellow-500/20",
        desc: "Superb daily focus! Over a week of continuous habit formation achieved."
      };
    } else {
      return {
        title: "Cosmic Phoenix",
        emoji: "🌟",
        color: "text-violet-500",
        bg: "bg-violet-500/10",
        glow: "shadow-violet-500/30",
        desc: "Elite status! Perfect habit consistency has unlocked cosmic cognitive flow."
      };
    }
  };

  const streakRank = getStreakRank(streakCount);

  // Generate continuous past 16 weeks data for GIT Heatmap (112 days)
  const generateHeatmapDays = () => {
    const days = [];
    const today = new Date();
    
    // We want 16 weeks, ending with today.
    // The total number of squares is 112 (16 weeks x 7 days).
    // Let's align the grid columns nicely so yesterday and today show correctly.
    // We will list dating from oldest to newest.
    const totalDays = 112; 
    
    for (let i = totalDays - 1; i >= 0; i--) {
      const current = new Date();
      current.setDate(today.getDate() - i);
      const key = current.toISOString().split('T')[0];
      const count = activityLog[key] || 0;
      days.push({
        date: current,
        dateString: key,
        count
      });
    }
    return days;
  };

  const heatmapDays = generateHeatmapDays();

  // Format date readable
  const formatDateReadable = (date: Date) => {
    return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Check custom milestones / badges states dynamically
  const getBadgeStatus = (badge: DashboardBadge) => {
    let current = 0;
    if (badge.type === 'wordCount') {
      current = totalWords;
    } else if (badge.type === 'mastery') {
      current = masteredCount;
    } else if (badge.type === 'streak') {
      current = streakCount;
    }
    const isUnlocked = current >= badge.threshold;
    return {
      current,
      isUnlocked,
      remainder: Math.max(0, badge.threshold - current)
    };
  };

  const getBadgeGraphic = (id: string, isUnlocked: boolean) => {
    const iconClass = `w-8 h-8 ${isUnlocked ? 'text-amber-500 dark:text-amber-400 animate-pulse' : 'text-slate-350 dark:text-slate-600'}`;
    switch (id) {
      case 'word-1':
        return <Star className={iconClass} />;
      case 'word-15':
        return <Target className={iconClass} />;
      case 'word-50':
        return <Trophy className={iconClass} />;
      case 'master-1':
        return <Sparkles className={iconClass} />;
      case 'master-15':
        return <Shield className={iconClass} />;
      case 'streak-3':
        return <Flame className={iconClass} />;
      case 'streak-7':
        return <Crown className={iconClass} />;
      case 'streak-30':
        return <Award className={iconClass} />;
      default:
        return <Medal className={iconClass} />;
    }
  };

  return (
    <div id="student-bento-dashboard" className="space-y-8 animate-fadeIn duration-200 text-left">
      
      {/* SECTION 1: OVERVIEW & KEY STATISTICS */}
      <section id="dashboard-overview-stats" className="space-y-6">
        {/* HEADER BANNER CARD */}
        <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="absolute inset-0 bg-radial-at-t from-amber-500/10 via-transparent to-transparent pointer-events-none select-none" />
          <div className="space-y-2 relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full font-black uppercase tracking-wider">Level {level} Dashboard</span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">Linguistic Crest Profile</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              Welcome back, Student Scholar
            </h2>
            <p className="text-sm text-slate-300 max-w-xl font-medium">
              You are currently ranked as a <span className="text-amber-400 font-extrabold">{rankName}</span> under the Spaced Repetition mastery engine. Complete daily drills, look up terms, and study flashcards to climb levels!
            </p>
          </div>

          {/* GAMIFIED CIRCULAR / GAUGE LEVEL PROFILE IN COLD SPACE */}
          <div className="shrink-0 relative z-10 flex flex-col items-center justify-center bg-slate-950/60 p-4 rounded-2xl border border-slate-800 min-w-[200px]">
            <span className="text-[10px] uppercase font-mono text-slate-400 font-black tracking-widest pl-0.5">ESTIMATED CREST XP</span>
            <span className="text-2xl font-black font-mono text-amber-400">{totalXp} XP</span>
            
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-3 mb-1.5 border border-slate-700">
              <div 
                className="bg-amber-500 h-full rounded-full transition-all duration-1000" 
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="w-full flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Progress: {percentage}%</span>
              <span>Next: {levelMax} XP</span>
            </div>
          </div>
        </div>

        {/* WORD OF THE DAY NOTIFICATION SYSTEM */}
        <div id="word-of-the-day-notification-card" className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-3xl p-6 shadow-xs relative overflow-hidden space-y-4">
          <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none select-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest font-black text-amber-600 dark:text-amber-400 uppercase bg-amber-500/15 px-3 py-1 rounded-full inline-flex items-center gap-1.5 select-none">
                <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500" /> Word of the Day Notification
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium select-none">
                Your linguistic spark has arrived! Under our Spaced Repetition regime, exploring another vocabulary term keeps your mental inventory fresh and versatile.
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
              <div className="text-[10px] font-mono font-bold text-amber-800 dark:text-amber-400 bg-white dark:bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-150 dark:border-slate-850 flex items-center gap-1.5 select-none md:shadow-3xs" title="Time remaining until next automatic word generation">
                <span className="text-xs">🔄</span>
                <span>ROTATES IN:</span>
                <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400">{formatCountdown(secondsLeft)}</span>
              </div>
              
              <div className="flex items-center gap-1 bg-white dark:bg-slate-950 pr-1 pl-2.5 py-1 rounded-xl border border-slate-150 dark:border-slate-850 md:shadow-3xs">
                <label htmlFor="inline-wotd-interval" className="text-[9px] font-mono text-slate-400 font-black tracking-wider select-none uppercase">UPDATE IN:</label>
                <select
                  id="inline-wotd-interval"
                  value={wotdUpdateInterval}
                  onChange={(e) => onUpdateWotdInterval?.(parseInt(e.target.value, 10))}
                  className="text-[10px] sm:text-xs font-black font-sans bg-transparent border-0 text-amber-600 dark:text-amber-400 cursor-pointer focus:outline-none focus:ring-0 pr-2 pl-1 select-none py-0.5"
                  title="Adjust Word of the Day Rotation Timer"
                >
                  <option value={1}>1 Min</option>
                  <option value={5}>5 Min</option>
                  <option value={10}>10 Min</option>
                  <option value={15}>15 Min</option>
                  <option value={30}>30 Min</option>
                  <option value={60}>1 Hr</option>
                  <option value={720}>12 Hr</option>
                  <option value={1440}>1 Day</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-150 dark:border-slate-850">
            {/* WORD AND CORE DETAILS COLUMN */}
            <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                    {wordOfTheDay.word}
                  </h3>
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-150 dark:border-slate-850">
                    {wordOfTheDay.ipa}
                  </span>
                  <AudioPronounce text={wordOfTheDay.word} targetLanguage={targetLanguage} size="sm" className="shadow-xxs bg-slate-50 dark:bg-slate-900 text-amber-500 h-8 w-8" />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-black block">Definition & Interpretation</span>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">
                    {wordOfTheDay.definition}
                  </p>
                </div>

                {wordOfTheDay.synonyms && wordOfTheDay.synonyms.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-black block">Key Synonyms</span>
                    <div className="flex flex-wrap gap-1.5">
                      {wordOfTheDay.synonyms.map(syn => (
                        <span key={syn} className="text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-lg">
                          {syn}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* SAVING TO STUDENT LIBRARY SECTION */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {savedStatus.isSaved ? (
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-black bg-emerald-500/10 px-3.5 py-1.5 rounded-full select-none border border-emerald-500/20 shadow-xxs">
                    <CheckCircle className="w-4 h-4" /> Already Saved to "{savedStatus.deckName}" Deck
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase text-slate-400 font-mono">Target Deck:</span>
                      {decks.length > 0 ? (
                        <select
                          id="wotd-save-deck-select"
                          value={wotdSaveDeckId}
                          onChange={(e) => setWotdSaveDeckId(e.target.value)}
                          className="px-3 py-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-black rounded-lg text-slate-700 dark:text-slate-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-500"
                        >
                          {decks.map(d => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.items.length})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-slate-400 font-bold">No active decks. Create one in Decks tab!</span>
                      )}
                    </div>

                    <button
                      id="save-wotd-btn"
                      onClick={() => {
                        if (onAddItemToDeck && wotdSaveDeckId && wordOfTheDay) {
                          onAddItemToDeck(wotdSaveDeckId, wordOfTheDay);
                        }
                      }}
                      disabled={decks.length === 0}
                      className="w-full sm:w-auto px-4 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs text-xs uppercase cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Save to Active Inventory
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* CONTEXTUAL EXAMPLES COLUMN */}
            <div className="lg:col-span-5 bg-slate-50/50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-900 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-black block">Contextual Study Showcase</span>
                {wordOfTheDay.examples && wordOfTheDay.examples.slice(0, 1).map((ex, exIdx) => (
                  <div key={exIdx} className="space-y-2">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold italic">
                      "{ex.english}"
                    </p>
                    <div className="bg-white/80 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850">
                      <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block mb-1">Literal interpretation</span>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug font-semibold text-left font-sans">
                        {ex.context}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-900/50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>ACTIVE LANGUAGE</span>
                <span className="font-extrabold text-amber-500 uppercase">{targetLanguage}</span>
              </div>
            </div>
          </div>
        </div>

        {/* BENTO STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          {/* BENTO 1: CONSISTENCE RANK & STREAK */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-4 hover:border-amber-400 dark:hover:border-amber-500/40 transition-colors">
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-xl ${streakRank.bg} ${streakRank.color}`}>
                <Flame className="w-6 h-6 fill-current animate-pulse" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold">STREAK CONTROL</span>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-gray-900 dark:text-white font-mono">{streakCount}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Days Active</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs font-black text-orange-600 dark:text-amber-400">{streakRank.emoji} {streakRank.title}</span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-normal pt-1 font-medium select-none">
                {streakRank.desc}
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-slate-850 flex items-center justify-between">
              <button
                onClick={onResetStreak}
                className="text-[9px] bg-red-400/5 hover:bg-red-400/10 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-lg font-bold uppercase cursor-pointer"
                title="Click only if streak is inaccurate"
              >
                Reset Streak
              </button>
              <span className="text-[9px] text-gray-400 dark:text-slate-500 font-bold uppercase tracking-wider">Streak Lock Active</span>
            </div>
          </div>

          {/* BENTO 2: ACTIVE INVENTORY BALANCE STACK */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-4 hover:border-amber-400 dark:hover:border-amber-500/40 transition-colors">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Layers className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold">SRS STATUS</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-gray-900 dark:text-white font-mono">{totalWords}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Vocabulary Words</span>
              </div>
              
              {/* Multi-segmented horizontal stacked progress bar */}
              {totalWords > 0 ? (
                <div className="w-full flex h-2 rounded-full overflow-hidden border border-gray-105 dark:border-slate-800 bg-gray-100 dark:bg-slate-950">
                  <div 
                    className="bg-violet-500 h-full transition-all duration-500" 
                    style={{ width: `${(newCount / totalWords) * 100}%` }}
                    title={`New Word Inventory: ${newCount} (${Math.round((newCount / totalWords) * 100)}%)`}
                  />
                  <div 
                    className="bg-amber-500 h-full transition-all duration-500" 
                    style={{ width: `${(learningCount / totalWords) * 100}%` }}
                    title={`Learning Inventory: ${learningCount} (${Math.round((learningCount / totalWords) * 100)}%)`}
                  />
                  <div 
                    className="bg-emerald-500 h-full transition-all duration-500" 
                    style={{ width: `${(masteredCount / totalWords) * 100}%` }}
                    title={`Mastered Inventory: ${masteredCount} (${Math.round((masteredCount / totalWords) * 100)}%)`}
                  />
                </div>
              ) : (
                <div className="w-full bg-slate-100 dark:bg-slate-850 h-2 rounded-full" />
              )}

              {/* Legends */}
              <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] text-gray-500 dark:text-slate-400 font-bold font-sans">
                <div className="flex flex-col">
                  <span className="flex items-center gap-1 text-violet-600 dark:text-violet-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500" /> New
                  </span>
                  <span className="font-mono text-xs font-black pl-2.5 text-gray-900 dark:text-slate-200">{newCount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Study
                  </span>
                  <span className="font-mono text-xs font-black pl-2.5 text-gray-900 dark:text-slate-200">{learningCount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Mastery
                  </span>
                  <span className="font-mono text-xs font-black pl-2.5 text-gray-900 dark:text-slate-200">{masteredCount}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-slate-850 text-right">
              <button 
                onClick={() => onNavigateToTab('deck')}
                className="text-[9px] hover:text-amber-600 dark:hover:text-amber-400 text-gray-400 dark:text-slate-500 font-sans font-black uppercase tracking-wide cursor-pointer transition-colors"
              >
                Manage Decks →
              </button>
            </div>
          </div>

          {/* BENTO 3: SPACED REPETITION DUE REVIEWS */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-4 hover:border-amber-400 dark:hover:border-amber-500/40 transition-colors">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold">DIAGNOSTICS</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-gray-900 dark:text-white font-mono">{dueReviewsCount}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Reviews Due</span>
              </div>
              
              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-tight pt-1 font-medium">
                Spaced repetition predicts retrieval effort. Reviews ensure deep synaptic retention.
              </p>
              <div className="flex items-center gap-1.5 pt-1.5 text-[10px] text-slate-500 dark:text-slate-455 font-bold">
                <span>Next Recall Interval:</span>
                <span className="text-slate-800 dark:text-slate-200 font-mono">{avgInterval > 0 ? `${avgInterval}d` : 'None'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-slate-850">
              <button
                onClick={() => onNavigateToTab('flashcards')}
                className="w-full text-center py-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500 dark:hover:bg-amber-500 hover:text-white rounded-lg text-[10px] uppercase font-black tracking-wide transition-all cursor-pointer"
              >
                Start Study Flashcards
              </button>
            </div>
          </div>

          {/* BENTO 4: GENERAL LEARNING EFFORD BALANCE */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-4 hover:border-amber-400 dark:hover:border-amber-500/40 transition-colors">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Trophy className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold">MEM Ease INDEX</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-gray-900 dark:text-white font-mono">{avgEase > 0 ? avgEase : "2.5"}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">SRS Factor</span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-tight pt-1 font-medium">
                A high SRS ease factor represents stronger retention with smaller recall impedance.
              </p>
              <div className="flex items-center gap-1.5 pt-1.5 text-[10px] text-slate-500 dark:text-slate-455 font-bold">
                <span>Retention Health:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono uppercase font-black">
                  {avgEase === 0 ? 'CALIBRATING' : avgEase >= 2.4 ? 'EXCELLENT' : avgEase >= 1.8 ? 'HEALTHY' : 'NEEDS DRILLS'}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-slate-850">
              <button
                onClick={() => onNavigateToTab('quiz')}
                className="w-full text-center py-1 bg-indigo-505/10 bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-950 dark:hover:bg-slate-705 hover:text-white rounded-lg text-[10px] uppercase font-black tracking-wide transition-all cursor-pointer"
              >
                Launch Mastery Quiz
              </button>
            </div>
          </div>

          {/* BENTO 5: DAILY NEW WORDS GOAL PROGRESS */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-4 hover:border-amber-400 dark:hover:border-amber-500/40 transition-colors">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Target className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold">DAILY GOAL</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-gray-900 dark:text-white font-mono">{wordsAddedToday}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">/ {resolvedDailyGoal} words</span>
              </div>
              
              <div className="w-full bg-slate-100 dark:bg-slate-950 h-2 rounded-full overflow-hidden border border-gray-105 dark:border-slate-800 mt-2 mb-1">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${goalProgressPercent}%` }}
                  title={`Daily Goal Progress: ${goalProgressPercent}%`}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] font-sans pt-1 font-bold">
                <span className="text-slate-500 dark:text-slate-400">Progress: {goalProgressPercent}%</span>
                <span className={wordsAddedToday >= resolvedDailyGoal ? "text-emerald-600 dark:text-emerald-450" : "text-amber-600 dark:text-amber-400 animate-pulse"}>
                  {wordsAddedToday >= resolvedDailyGoal 
                    ? "Goal Completed! 🎉" 
                    : `${resolvedDailyGoal - wordsAddedToday} to go`}
                </span>
              </div>

              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug pt-2 select-none">
                Adding vocabulary regularly keeps your custom deck growing. Change goal in settings.
              </p>
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-slate-850">
              <button
                onClick={() => onNavigateToTab('search')}
                className="w-full text-center py-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500 dark:hover:bg-amber-500 hover:text-white rounded-lg text-[10px] uppercase font-black tracking-wide transition-all cursor-pointer"
              >
                Search New Words
              </button>
            </div>
          </div>

          {/* BENTO 6: STREAK SAVER SHOP & COINS */}
          <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-4 hover:border-amber-400 dark:hover:border-amber-500/40 transition-colors">
            <div className="flex justify-between items-start">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
                <Coins className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold">STREAK SHOP</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-black text-slate-900 dark:text-white font-mono">{coins}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-bold ml-1.5">Coins 🪙</span>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400 font-mono">{streakSavers}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-bold ml-1">Savers 🛡️</span>
                </div>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug pt-2 select-none">
                Keep your consecutive study streak safe even if you miss a day! Spend 100 Coins to buy a Streak Saver.
              </p>
            </div>

            <div className="pt-2 border-t border-gray-105 dark:border-slate-850">
              <button
                onClick={onBuyStreakSaver}
                disabled={coins < 100}
                className={`w-full text-center py-1.5 rounded-lg text-[10px] uppercase font-black tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                  coins >= 100 
                    ? 'bg-emerald-500/10 hover:bg-emerald-500 hover:text-white text-emerald-700 dark:text-emerald-400 border-emerald-500/20 active:scale-95' 
                    : 'bg-gray-50 dark:bg-slate-800/50 text-gray-400 dark:text-slate-600 border-gray-100 dark:border-slate-800 cursor-not-allowed'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Buy Streak Saver (-100 Coins 🪙)
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 2: DAILY STUDY INTENSITY HEATMAP */}
      <section id="dashboard-activity" className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-3xl p-5 md:p-6 shadow-3xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-5 h-5 text-amber-500 shrink-0" />
              <h3 className="text-base font-black tracking-tight text-gray-950 dark:text-white uppercase font-sans">
                Daily Study Intensity Heatmap
              </h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400 font-medium font-sans">
              Continuous tracker monitoring consecutive interactions (queries, additions, flashcard reviews, quizzes) over the past 16 weeks. Hover to inspect precise logs.
            </p>
          </div>

          {/* COLOR LEGEND */}
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-slate-500 font-black uppercase tracking-wider font-sans">
            <span>Less</span>
            <div className="w-2.5 h-2.5 rounded-xs bg-slate-100 dark:bg-slate-800/40 border border-slate-205 dark:border-transparent" />
            <div className="w-2.5 h-2.5 rounded-xs bg-amber-500/15" />
            <div className="w-2.5 h-2.5 rounded-xs bg-amber-500/40" />
            <div className="w-2.5 h-2.5 rounded-xs bg-amber-500/70" />
            <div className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
            <span>More</span>
          </div>
        </div>

        {/* INTERACTIVE SCROLLABLE GRID DISPLAY */}
        <div className="w-full overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-amber-500/35">
          <div className="min-w-[650px] p-2 flex gap-4 select-none">
            
            {/* Weekdays indicator labels */}
            <div className="flex flex-col justify-between text-[11px] text-gray-400 dark:text-slate-500 font-mono font-bold pr-1 pt-1 h-[95px] w-8">
              <span>Mon</span>
              <span className="invisible">Tue</span>
              <span>Wed</span>
              <span className="invisible">Thu</span>
              <span>Fri</span>
              <span className="invisible">Sat</span>
              <span>Sun</span>
            </div>

            {/* Git-Style Weeks Matrix Columns (16 columns, each having weeks ending in chronological sequence) */}
            <div className="flex flex-1 justify-between flex-row">
              {(() => {
                // Let's divide heatmapDays (112 items) into 16 weeks (each week starting on Monday)
                const weeks = [];
                for (let w = 0; w < 16; w++) {
                  const weekDays = heatmapDays.slice(w * 7, (w * 7) + 7);
                  weeks.push(weekDays);
                }

                return weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col justify-between h-[105px]">
                    {week.map((day, dIdx) => {
                      let cellColor = "bg-slate-100 dark:bg-slate-850/40 border border-gray-200/40 dark:border-transparent";
                      if (day.count >= 9) {
                        cellColor = "bg-amber-600 dark:bg-amber-500 shadow-xs shadow-amber-500/20";
                      } else if (day.count >= 6) {
                        cellColor = "bg-amber-505 dark:bg-amber-500/80";
                      } else if (day.count >= 3) {
                        cellColor = "bg-amber-500/40 dark:bg-amber-500/50";
                      } else if (day.count >= 1) {
                        cellColor = "bg-amber-500/15 dark:bg-amber-500/20";
                      }

                      return (
                        <div 
                          key={dIdx}
                          className={`w-3.5 h-3.5 rounded-xs ${cellColor} transition-all duration-300 relative group cursor-pointer hover:ring-2 hover:ring-amber-500`}
                        >
                          {/* Rich hover state tool-tip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:flex flex-col items-center pointer-events-none z-50">
                            <div className="bg-slate-950 text-slate-50 text-[10px] sm:text-xxs font-black px-2 py-1 rounded-md whitespace-nowrap shadow-md leading-normal font-sans border border-slate-800 text-center uppercase">
                              <span className="text-amber-400 font-extrabold">{day.count} {day.count === 1 ? 'interaction' : 'interactions'}</span>
                              <br />
                              <span className="text-[8px] text-slate-400 font-mono font-bold tracking-tight">{formatDateReadable(day.date)}</span>
                            </div>
                            <div className="w-1.5 h-1.5 bg-slate-950 rotate-45 -mt-1 border-r border-b border-slate-800" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ));
              })()}
            </div>

          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-gray-400 dark:text-slate-500 font-mono pl-1 pt-0.5">
          <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Interactions count all vocabulary actions, including queries, item saves, reviews, reader interaction points, and quiz scores globally.</span>
        </div>
      </section>

      {/* SECTION 3: ACHIEVEMENTS (Requested parent section) */}
      <section id="achievements" className="bg-transparent space-y-6">
        {/* Achievements Group Header */}
        <div className="border-b border-gray-150 dark:border-slate-800 pb-3 flex items-center gap-2">
          <Trophy className="w-5.5 h-5.5 text-amber-500 shrink-0 animate-pulse" />
          <h2 className="text-xl font-black tracking-tight text-gray-950 dark:text-white uppercase font-sans">
            Achievements
          </h2>
        </div>

        {/* LINGUISTIC ACHIEVEMENTS PORTFOLIO SUB-SECTION (Memory Retention simulation chart) */}
        <div id="linguistic-achievements-portfolio" className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-3xl p-5 md:p-6 shadow-3xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <Brain className="w-5 h-5 text-amber-500 shrink-0" />
                <h3 className="text-base font-black tracking-tight text-gray-950 dark:text-white uppercase font-sans">
                  Linguistic Achievements Portfolio
                </h3>
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-400 font-medium font-sans">
                Mathematical modeling simulating Ebbinghaus forgetting curves for active vocabulary cards over time.
              </p>
            </div>

            {/* Projection Interval Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800 gap-1 shrink-0 self-start sm:self-center">
              <button
                type="button"
                onClick={() => setProjectionDays(14)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  projectionDays === 14
                    ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-3xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-850"
                }`}
              >
                14-Day Outlook
              </button>
              <button
                type="button"
                onClick={() => setProjectionDays(30)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  projectionDays === 30
                    ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-3xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-850"
                }`}
              >
                30-Day Outlook
              </button>
            </div>
          </div>

          {/* Informational Panel - Key Analytics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-slate-50/70 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono block">
                Current Memory Stability
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">
                  {predictedRetentionToday}%
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Retention Today
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-450 leading-snug font-sans">
                {isSimulationDemo 
                  ? "Showing representative simulation. Save your first words to plot dynamic real forgetting patterns."
                  : `Based on your average review intervals, you are predicted to recall ${predictedRetentionToday}% of saved words if tested today.`}
              </p>
            </div>

            <div className="bg-slate-50/70 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono block">
                Passive Decay Forecast
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-rose-500 font-mono">
                  {predictedRetentionEndNoReview}%
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-450">
                  At Day {projectionDays}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-455 leading-snug font-sans">
                If you stop taking reviews, memory trace decay will diminish composite retention down to <span className="text-rose-500 font-bold">{predictedRetentionEndNoReview}%</span> by day {projectionDays}.
              </p>
            </div>

            <div className="bg-slate-50/70 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-mono block">
                SRS Advantage Booster
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-emerald-500 font-mono">
                  {predictedRetentionEndWithReview}%
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  With Daily SRS
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-455 leading-snug font-sans">
                Keeping vocabulary active on due dates locks average retention above <span className="text-emerald-500 font-bold">{predictedRetentionEndWithReview}%</span>, saving hours of unnecessary repetitive cramming.
              </p>
            </div>

          </div>

          {/* The recharts chart panel */}
          <div className="p-3 bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl border border-slate-150 dark:border-slate-850">
            <div className="h-64 sm:h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={simulationData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorSrs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorDecay" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
                  <XAxis 
                    dataKey="day" 
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold', fontFamily: 'monospace' }}
                  />
                  <YAxis 
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold', fontFamily: 'monospace' }}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const dayData = payload[0].payload;
                        return (
                          <div className="bg-slate-950 text-slate-50 text-[11px] p-3 rounded-xl shadow-lg border border-slate-800 space-y-1.5 font-sans leading-normal">
                            <p className="font-extrabold text-amber-400 uppercase tracking-wider">{dayData.day === 'Today' ? 'Today' : `Projection: ${dayData.day}`}</p>
                            <div className="space-y-0.5 font-medium">
                              <p className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                With Daily Reviews: <span className="text-emerald-400 font-mono font-bold">{dayData.withReview}%</span>
                              </p>
                              <p className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                Without Reviews: <span className="text-rose-400 font-mono font-bold">{dayData.noReview}%</span>
                              </p>
                              {!isSimulationDemo && dayData.dueCount > 0 && (
                                <p className="text-[9px] text-slate-400 pt-1 font-mono">
                                  🎯 {dayData.dueCount} {dayData.dueCount === 1 ? 'card' : 'cards'} will progress due for review.
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', fontFamily: 'sans-serif' }}
                    formatter={(value) => {
                      if (value === 'withReview') return <span className="text-emerald-600 dark:text-emerald-400">With Daily Spaced Repetition</span>;
                      if (value === 'noReview') return <span className="text-rose-500">Without Reviews (Forgetting Curve)</span>;
                      return value;
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="withReview" 
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#colorSrs)" 
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="noReview" 
                    stroke="#f43f5e" 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#colorDecay)" 
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-gray-400 dark:text-slate-500 font-mono pl-1 pt-0.5">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Predicted using standard Ebbinghaus half-life decay function relative to individual word intervals.</span>
            </div>
            {daysToCriticalForgetting ? (
              <span className="text-amber-600 dark:text-amber-400 font-bold font-sans">
                ⚠️ Attention: Retention drops below 60% on Day {daysToCriticalForgetting} if unstudied!
              </span>
            ) : !isSimulationDemo ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold font-sans">
                ✨ Excellent! Your active review schedule keeps memory stability strong.
              </span>
            ) : null}
          </div>
        </div>

        {/* LINGUISTIC CREST BADGES MILISTONE CABINET (Badges Showcase) */}
        <div id="linguistic-crest-badges-cabinet" className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-850 rounded-3xl p-5 md:p-6 shadow-3xs space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Award className="w-5 h-5 text-amber-500 shrink-0 animate-pulse" />
              <h3 className="text-base font-black tracking-tight text-gray-950 dark:text-white uppercase font-sans">
                Linguistic Crest Badges & Milestones
              </h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400 font-medium font-sans">
              Accomplish milestones based on study streak consistency, saved vocabulary terms, and spaced repetition mastery scores. Unlocked honors glow brightly in your cabinet!
            </p>
          </div>

          {/* BADGES SHOWCASE GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {BADGES_CONFIG.map(badge => {
              const { current, isUnlocked, remainder } = getBadgeStatus(badge);
              
              return (
                <div 
                  key={badge.id}
                  className={`p-4 rounded-2xl border transition-all duration-300 relative flex flex-col justify-between space-y-3 ${
                    isUnlocked 
                      ? 'bg-amber-500/5 dark:bg-amber-500/10 border-amber-350 dark:border-amber-500/35 shadow-2xs hover:scale-101 hover:shadow-xs hover:border-amber-450' 
                      : 'bg-slate-50/70 dark:bg-slate-950/20 border-gray-150 dark:border-slate-850/60 opacity-60'
                  }`}
                >
                  
                  {/* LOCKED / UNLOCKED CAPTION AT TOP RIGHT */}
                  <div className="absolute top-4 right-4 text-[9px] uppercase font-black tracking-widest flex items-center gap-1">
                    {isUnlocked ? (
                      <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                        <Unlock className="w-3 h-3" /> Unlocked
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-600 font-bold flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-left">
                    {/* GRAPHIC CIRCLE */}
                    <div className={`p-3 w-14 h-14 rounded-full flex items-center justify-center ${
                      isUnlocked 
                        ? 'bg-amber-500/15 border border-amber-500/20' 
                        : 'bg-slate-100 dark:bg-slate-900 border border-slate-205 dark:border-slate-850'
                    }`}>
                      {getBadgeGraphic(badge.id, isUnlocked)}
                    </div>

                    <div className="space-y-1 pt-1.5">
                      <h4 className="text-xs font-black uppercase text-gray-950 dark:text-slate-50 tracking-wide">
                        {badge.name}
                      </h4>
                      <p className="text-[10px] text-gray-500 dark:text-slate-400 leading-normal font-medium pr-8">
                        {badge.description}
                      </p>
                    </div>
                  </div>

                  {/* VISUAL PROGRESS BAR */}
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[9px] font-bold text-gray-400 dark:text-slate-500 font-mono">
                      <span>Progress</span>
                      <span>{current} / {badge.threshold} ({Math.min(100, Math.round((current / badge.threshold) * 100))}%)</span>
                    </div>
                    <div className="w-full bg-slate-50 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden border border-gray-150 dark:border-slate-800">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          isUnlocked 
                            ? 'bg-amber-500 shadow-3xs shadow-amber-500/25' 
                            : 'bg-amber-500/50 dark:bg-amber-500/30'
                        }`}
                        style={{ width: `${Math.min(100, Math.round((current / badge.threshold) * 100))}%` }}
                      />
                    </div>
                  </div>

                  {/* PROGRESS BOTTOM INDICATIONS */}
                  <div className="pt-2 border-t border-gray-100 dark:border-slate-850 flex items-center justify-between text-[10px]">
                    <span className="text-gray-400 dark:text-slate-500 font-mono font-bold uppercase select-none">Goal: {badge.requirementText}</span>
                    {!isUnlocked && remainder > 0 && (
                      <span className="text-slate-500 dark:text-amber-400/80 font-bold font-sans">
                        ({remainder} left)
                      </span>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
}
