import { useState, useEffect, useCallback, useMemo } from 'react';
import { VocabularyItem, QuizQuestion } from '../types';
import { Award, CheckCircle2, XCircle, RotateCcw, AlertTriangle, BookOpen, Smile, ChevronRight } from 'lucide-react';

interface QuizTrainerProps {
  items: VocabularyItem[];
  onRecordActivity?: () => void;
}

// Fallback high-value vocabulary words if students have less than 4 words saved
const FALLBACK_WORDS: VocabularyItem[] = [
  {
    id: 'f1',
    word: 'Meticulous',
    status: 'New',
    addedAt: new Date().toISOString(),
    lastReviewedAt: null,
    interval: 1,
    ease: 2.5,
    details: {
      word: 'Meticulous',
      ipa: '/mɪˈtɪk.jə.ləs/',
      definition: 'Showing great attention to detail; very careful and precise.',
      synonyms: ['Precise', 'Thorough', 'Conscientious'],
      examples: [
        { english: "She was meticulous about keeping her workspace tidy and systematized.", context: "At a professional office setup" },
        { english: "The builder gave a meticulous inspection of the blueprints before framing.", context: "During a construction planning" },
        { english: "Preparing exquisite pastry requires a meticulous measurement of fine flour.", context: "While baking at home" }
      ]
    }
  },
  {
    id: 'f2',
    word: 'Ephemeral',
    status: 'New',
    addedAt: new Date().toISOString(),
    lastReviewedAt: null,
    interval: 1,
    ease: 2.5,
    details: {
      word: 'Ephemeral',
      ipa: '/ɪˈfem.ər.əl/',
      definition: 'Lasting for a very short time; transient or fleeting.',
      synonyms: ['Fleeting', 'Transient', 'Temporary'],
      examples: [
        { english: "Fame on social media can be highly ephemeral so don't count on it entirely.", context: "Talking with an online influencer" },
        { english: "The beauty of wild cherry blossoms is beautiful but famously ephemeral.", context: "Walking in a Japanese garden in Spring" },
        { english: "A rainbow is an ephemeral display of refracted light right after heavy showers.", context: "Pointing at the sky with friends" }
      ]
    }
  },
  {
    id: 'f3',
    word: 'Redundant',
    status: 'New',
    addedAt: new Date().toISOString(),
    lastReviewedAt: null,
    interval: 1,
    ease: 2.5,
    details: {
      word: 'Redundant',
      ipa: '/rɪˈdʌn.dənt/',
      definition: 'No longer needed or useful; superfluous or repetitive.',
      synonyms: ['Repetitive', 'Superfluous', 'Unnecessary'],
      examples: [
        { english: "Writing 'ATM machine' is redundant because the M already stands for machine.", context: "In an English grammar lesson" },
        { english: "With cloud servers online, our oldest physical tape storage became redundant.", context: "At a technology planning meeting" },
        { english: "Try to delete redundant adverbs to make your essays cleaner and punchier.", context: "Reviewing homework with a tutor" }
      ]
    }
  },
  {
    id: 'f4',
    word: 'Cognizant',
    status: 'New',
    addedAt: new Date().toISOString(),
    lastReviewedAt: null,
    interval: 1,
    ease: 2.5,
    details: {
      word: 'Cognizant',
      ipa: '/ˈkɒɡ.nɪ.zənt/',
      definition: 'Having knowledge or being fully aware of something.',
      synonyms: ['Aware', 'Mindful', 'Conscious'],
      examples: [
        { english: "We must be cognizant of the safety regulations before entering the lab deck.", context: "Safety briefing at a chemical facility" },
        { english: "She is highly cognizant of customer feedback when designing mobile updates.", context: "Software designer describing their workflow" },
        { english: "As travelers, we should be cognizant of cultural norms to avoid misunderstanding.", context: "Giving advice to a friend going abroad" }
      ]
    }
  }
];

export default function QuizTrainer({ items, onRecordActivity }: QuizTrainerProps) {
  // Use items if we have at least 3 items, otherwise combine/use fallback so quiz is fully operational!
  const studyPool = useMemo(() => {
    return items.length >= 3 ? items : [...items, ...FALLBACK_WORDS];
  }, [items]);
  
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isUsingFallbacks, setIsUsingFallbacks] = useState(items.length < 3);
  
  // Custom states for tracking user responses and drill sessions
  const [userAnswers, setUserAnswers] = useState<{ [qId: string]: string }>({});
  const [isDrillSession, setIsDrillSession] = useState(false);

  const generateQuiz = useCallback((overrideItems?: VocabularyItem[]) => {
    const list = overrideItems ? [...overrideItems] : [...studyPool];
    if (list.length === 0) return;

    const generatedQs: QuizQuestion[] = [];

    // Create high-focused drill questions if in drill mode, otherwise standard 5 questions max
    const numberOfQuestions = overrideItems ? list.length : Math.min(5, list.length);
    const shuffledPool = list.sort(() => 0.5 - Math.random()).slice(0, numberOfQuestions);

    shuffledPool.forEach((targetItem, idx) => {
      // Pick random question type: definition, synonym, or fill-blank
      const types: ('definition' | 'synonym' | 'fill-blank')[] = ['definition', 'synonym', 'fill-blank'];
      const qType = types[Math.floor(Math.random() * types.length)];

      let qText = '';
      let correct = targetItem.word;
      
      // Compute distractor options. We need at least 3 wrong choices.
      let wrongOptionsPool = studyPool.filter(w => w.word.toLowerCase().trim() !== targetItem.word.toLowerCase().trim()).map(w => w.word);
      
      // If the studyPool doesn't have enough other words, pull from FALLBACKS to avoid empty distractors
      if (wrongOptionsPool.length < 3) {
        const extraWrong = FALLBACK_WORDS
          .filter(w => w.word.toLowerCase().trim() !== targetItem.word.toLowerCase().trim() && !wrongOptionsPool.includes(w.word))
          .map(w => w.word);
        wrongOptionsPool = [...wrongOptionsPool, ...extraWrong];
      }

      // Distractor choices helper
      const getDistractors = (pool: string[], count = 3) => {
        return pool.sort(() => 0.5 - Math.random()).slice(0, count);
      };

      if (qType === 'definition') {
        qText = `Which word is defined as: "${targetItem.details.definition}"?`;
        const distractors = getDistractors(wrongOptionsPool);
        const options = [correct, ...distractors].sort(() => 0.5 - Math.random());

        generatedQs.push({
          id: `q-${idx}`,
          question: qText,
          options,
          correctAnswer: correct,
          wordId: targetItem.id,
          type: 'definition'
        });
      } else if (qType === 'synonym' && targetItem.details.synonyms && targetItem.details.synonyms.length > 0) {
        const targetSyn = targetItem.details.synonyms[0];
        qText = `Which word is a synonym or closely relates to: "${targetSyn}"?`;
        const distractors = getDistractors(wrongOptionsPool);
        const options = [correct, ...distractors].sort(() => 0.5 - Math.random());

        generatedQs.push({
          id: `q-${idx}`,
          question: qText,
          options,
          correctAnswer: correct,
          wordId: targetItem.id,
          type: 'synonym'
        });
      } else {
        // Fill blank
        const sampleExample = targetItem.details.examples[Math.floor(Math.random() * targetItem.details.examples.length)];
        // Blanket word inside sentence (flexible match)
        let blankedSentence = sampleExample.english;
        try {
          const regex = new RegExp(`\\b${targetItem.word}\\b`, 'gi');
          if (regex.test(sampleExample.english)) {
            blankedSentence = sampleExample.english.replace(regex, '_______');
          } else {
            blankedSentence = sampleExample.english.replace(new RegExp(targetItem.word, 'gi'), '_______');
          }
        } catch (e) {
          blankedSentence = sampleExample.english.replace(targetItem.word, '_______');
        }

        qText = `Fill in the missing word: "${blankedSentence}" (Context: ${sampleExample.context})`;
        const distractors = getDistractors(wrongOptionsPool);
        const options = [correct, ...distractors].sort(() => 0.5 - Math.random());

        generatedQs.push({
          id: `q-${idx}`,
          question: qText,
          options,
          correctAnswer: correct,
          wordId: targetItem.id,
          type: 'fill-blank'
        });
      }
    });

    setQuestions(generatedQs);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setQuizFinished(false);
    setUserAnswers({});
  }, [studyPool]);

  useEffect(() => {
    setIsUsingFallbacks(items.length < 3);
    setIsDrillSession(false);
    generateQuiz();
  }, [items, generateQuiz]);

  const handleSelectAnswer = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
  };

  const handleSubmitAnswer = () => {
    if (isAnswered || !selectedAnswer) return;

    setIsAnswered(true);
    const currentQ = questions[currentQuestionIndex];
    setUserAnswers(prev => ({ ...prev, [currentQ.id]: selectedAnswer }));

    if (selectedAnswer === currentQ.correctAnswer) {
      setScore(prev => prev + 1);
    }
    if (onRecordActivity) {
      onRecordActivity();
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setQuizFinished(true);
    }
  };

  if (studyPool.length < 3) {
    return (
      <div className="text-center py-12 bg-white/50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-gray-200 dark:border-slate-800 p-8">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h4 className="font-bold text-gray-700 dark:text-slate-200">Need more vocabulary cards</h4>
        <p className="text-sm text-gray-500 dark:text-slate-405">
          We need at least 3 cards in context to generate options. Try typing a new word in the dictionary search box first!
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <button
          onClick={() => {
            setIsDrillSession(false);
            generateQuiz();
          }}
          className="px-6 py-2.5 bg-amber-500 text-white rounded-xl shadow-xs font-bold hover:bg-amber-600 transition-colors cursor-pointer"
        >
          Initialize Vocabulary Quiz
        </button>
      </div>
    );
  }

  if (quizFinished) {
    const percentage = Math.round((score / questions.length) * 100);
    
    // Compute missed items from questions that weren't answered correctly
    const missedQuestions = questions.filter(q => userAnswers[q.id] !== q.correctAnswer);
    const missedItems = missedQuestions
      .map(q => studyPool.find(item => item.id === q.wordId || item.word.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()))
      .filter((item): item is VocabularyItem => !!item);
    
    return (
      <div id="quiz-summary-panel" className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 p-8 rounded-3xl shadow-sm text-center space-y-6">
        <div className="relative inline-flex items-center justify-center p-3.5 bg-amber-50 dark:bg-amber-950/40 rounded-full text-amber-600 dark:text-amber-400">
          <Award className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl font-black font-sans text-gray-900 dark:text-slate-50">
            {isDrillSession ? "Drill Practice Completed!" : "Quiz Completed!"}
          </h3>
          <p className="text-xs text-gray-500 dark:text-slate-400 select-none">
            {isDrillSession 
              ? `You re-drilled your target words to lock them in.`
              : isUsingFallbacks 
                ? "Studied fallback high-value words because your personal list has less than 3 terms."
                : "Great job practicing terms from your personal workspace deck!"
            }
          </p>
        </div>

        {/* Big Score representation */}
        <div className="bg-gray-50 dark:bg-slate-800 p-5 rounded-2xl border border-gray-105 dark:border-slate-700 space-y-1 select-none">
          <span className="text-4xl font-extrabold font-mono text-gray-900 dark:text-slate-50">{score} / {questions.length}</span>
          <p className="text-xs font-bold text-gray-400 dark:text-slate-500 capitalize">Mastery Score: {percentage}%</p>
        </div>

        <div className="space-y-3 pt-2">
          {percentage === 100 ? (
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-450 flex items-center justify-center gap-1">
              <Smile className="w-4 h-4" /> Flawless 100%! You have absolute mastery of these terms!
            </p>
          ) : percentage >= 60 ? (
            <p className="text-xs text-amber-600 dark:text-amber-400 font-bold">Good effort! Try testing yourself again to solidify memorization.</p>
          ) : (
            <p className="text-xs text-red-500 dark:text-red-400 font-bold">A bit more study needed. Flip back to the Flashcards to review meanings!</p>
          )}

          {/* Missed Words Section */}
          {missedItems.length > 0 && (
            <div className="text-left space-y-3 pt-4 border-t border-gray-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-red-505 dark:text-red-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 animate-pulse text-red-500 shrink-0" />
                  Words Missed ({missedItems.length})
                </h4>
                <span className="text-[9px] font-bold text-gray-400 dark:text-slate-500 font-mono">NEEDS RE-DRILLING</span>
              </div>
              
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {missedItems.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="p-3 bg-red-50/40 dark:bg-red-950/15 border border-red-100/70 dark:border-red-900/40 rounded-xl space-y-1.5 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-100">{item.word}</span>
                      {item.details?.ipa && (
                        <span className="text-[9px] font-mono text-gray-400 dark:text-slate-500">{item.details.ipa}</span>
                      )}
                    </div>
                    {item.details?.definition && (
                      <p className="text-[10px] leading-relaxed text-gray-500 dark:text-slate-400">
                        {item.details.definition}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <button
                id="redrill-missed-btn"
                onClick={() => {
                  setIsDrillSession(true);
                  generateQuiz(missedItems);
                }}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2 font-sans uppercase tracking-wider"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Re-drill these {missedItems.length} {missedItems.length === 1 ? 'word' : 'words'}
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <button
              id="restart-quiz-btn"
              onClick={() => {
                setIsDrillSession(false);
                generateQuiz();
              }}
              className="flex-1 py-3 bg-gray-950 hover:bg-black dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-white text-sm font-extrabold rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> 
              {isDrillSession ? "Back to Full Quiz" : "Restart Standard Quiz"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Progress header */}
      <div className="flex justify-between items-center px-1 text-xs text-gray-500 dark:text-slate-400 select-none">
        <span className="font-semibold bg-gray-100 dark:bg-slate-850 px-2 py-1 rounded-lg">
          QUESTION {currentQuestionIndex + 1} OF {questions.length}
        </span>
        
        {isDrillSession ? (
          <span className="font-bold text-red-600 dark:text-red-400 flex items-center gap-1 bg-red-50 dark:bg-red-950/40 px-2 py-1 rounded-lg animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            Targeted Re-drill Session
          </span>
        ) : (
          <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 rounded-lg">
            <BookOpen className="w-3.5 h-3.5" />
            Strengthening Vocabulary
          </span>
        )}
      </div>

      {/* QUIZ PANEL CARD */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-xs relative rounded-3xl p-6 md:p-8 space-y-6">
        {/* Question sentence */}
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-slate-500">
            {currentQ.type === 'definition' && "Definition Match"}
            {currentQ.type === 'synonym' && "Synonym Finder"}
            {currentQ.type === 'fill-blank' && "Conversational Cloze Drill"}
          </span>
          <h2 className="text-base md:text-lg font-bold font-sans text-gray-800 dark:text-slate-100 leading-relaxed">
            {currentQ.question}
          </h2>
        </div>

        {/* Options grid */}
        <div className="space-y-2.5">
          {currentQ.options.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = option === currentQ.correctAnswer;
            
            let btnStyle = "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-250 hover:bg-gray-100 dark:hover:bg-slate-750";
            
            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500";
              } else if (isSelected) {
                btnStyle = "bg-red-50 dark:bg-red-950/30 border-red-500 text-red-950 dark:text-red-105 ring-1 ring-red-500";
              } else {
                btnStyle = "bg-gray-50 opacity-60 dark:bg-slate-800/40 border-gray-100 dark:border-slate-850 text-gray-500 dark:text-slate-400";
              }
            } else if (isSelected) {
              btnStyle = "bg-amber-50 dark:bg-amber-950/30 border-amber-500 text-amber-950 dark:text-amber-105 ring-1 ring-amber-500";
            }

            return (
              <button
                id={`quiz-option-${idx}`}
                key={idx}
                onClick={() => handleSelectAnswer(option)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-xl border text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center justify-between ${btnStyle}`}
              >
                <span>{option}</span>
                {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Action bar */}
        <div className="flex gap-3 justify-end pt-2">
          {!isAnswered ? (
            <button
              id="submit-quiz-answer"
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer}
              className="px-6 py-2.5 bg-gray-900 hover:bg-black dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-white font-bold text-sm rounded-xl transition-all cursor-pointer disabled:opacity-40"
            >
              Verify Answer
            </button>
          ) : (
            <button
              id="next-quiz-question"
              onClick={handleNextQuestion}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-xl transition-all cursor-pointer flex items-center gap-1"
            >
              <span>{currentQuestionIndex + 1 === questions.length ? "Finish Quiz" : "Next Drill"}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
