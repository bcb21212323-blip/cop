import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { VocabularyItem, MasteryStatus, Deck } from '../types';
import { 
  Search, 
  Trash2, 
  Calendar, 
  CheckCircle, 
  BookOpen, 
  Clock, 
  Plus, 
  Edit, 
  Layers, 
  Move, 
  Copy, 
  X, 
  FolderPlus, 
  ChevronRight,
  CheckSquare,
  Square,
  Trophy,
  Award,
  Zap,
  Crown,
  Target,
  Shield,
  Sparkles,
  Star,
  Medal,
  Flame,
  Download
} from 'lucide-react';
import AudioPronounce from './AudioPronounce';
import { downloadDeckAsPDF } from '../utils/pdfGenerator';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';

interface DecksManagerProps {
  decks: Deck[];
  activeDeckId: string;
  onSetActiveDeckId: (id: string) => void;
  onAddEmptyDeck: (name: string) => void;
  onDeleteDeck: (id: string) => void;
  onRenameDeck: (id: string, name: string) => void;
  onMoveItemToDeck: (itemId: string, sourceDeckId: string, destDeckId: string) => void;
  onCopyItemToDeck: (itemId: string, sourceDeckId: string, destDeckId: string) => void;
  onBulkMoveItems: (itemIds: string[], sourceDeckId: string, destDeckId: string) => void;
  onBulkCopyItems: (itemIds: string[], sourceDeckId: string, destDeckId: string) => void;
  onBulkCreateDeckAndMove: (itemIds: string[], sourceDeckId: string, newDeckName: string) => void;
  items: VocabularyItem[];
  onDeleteItem: (id: string) => void;
  onUpdateStatus: (id: string, status: MasteryStatus) => void;
}

export default function DecksManager({
  decks,
  activeDeckId,
  onSetActiveDeckId,
  onAddEmptyDeck,
  onDeleteDeck,
  onRenameDeck,
  onMoveItemToDeck,
  onCopyItemToDeck,
  onBulkMoveItems,
  onBulkCopyItems,
  onBulkCreateDeckAndMove,
  items,
  onDeleteItem,
  onUpdateStatus
}: DecksManagerProps) {
  const [filter, setFilter] = useState<MasteryStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Local component states for directory additions/renames
  const [newDeckNameInput, setNewDeckNameInput] = useState('');
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [editingNameValue, setEditingNameValue] = useState('');
  const [deckIdToDeleteConfirm, setDeckIdToDeleteConfirm] = useState<string | null>(null);

  // Bulk word checkboxes state
  const [selectedWordIds, setSelectedWordIds] = useState<string[]>([]);
  // Bulk target deck selector
  const [bulkTargetDeckId, setBulkTargetDeckId] = useState<string>('');
  const [bulkNewDeckName, setBulkNewDeckName] = useState('');

  // Celebration UI states
  const [celebrationWord, setCelebrationWord] = useState<{ id: string; word: string } | null>(null);
  const [celebrationParticles, setCelebrationParticles] = useState<Array<{ id: number; x: number; y: number; color: string; size: number; delay: number; scale: number; rotate: number; shape: 'circle' | 'square' | 'triangle' }>>([]);

  const COLOR_PALETTE = ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#EF4444', '#06B6D4'];
  const SIZE_OPTIONS = [8, 10, 12, 14, 16];
  const SHAPE_OPTIONS = ['circle', 'square', 'triangle'] as const;

  const handleTriggerCelebration = (id: string, word: string) => {
    // Set active word for modal overlay
    setCelebrationWord({ id, word });

    // Generate random explosion particles
    const generatedParticles = Array.from({ length: 65 }).map((_, i) => {
      // Uniform random direction angle around 360 degrees
      const angle = Math.random() * Math.PI * 2;
      // Random velocity distance
      const velocity = 80 + Math.random() * 250;
      const x = Math.cos(angle) * velocity;
      // Pull upwards slightly (negative y) offset for visual gravity aesthetic
      const y = Math.sin(angle) * velocity - 80;
      
      const color = COLOR_PALETTE[Math.floor(COLOR_PALETTE.length * Math.random())];
      const size = SIZE_OPTIONS[Math.floor(SIZE_OPTIONS.length * Math.random())];
      const shape = SHAPE_OPTIONS[Math.floor(SHAPE_OPTIONS.length * Math.random())];

      return {
        id: i,
        x,
        y,
        color,
        size,
        delay: Math.random() * 0.12,
        scale: 0.5 + Math.random() * 0.9,
        rotate: Math.random() * 720,
        shape
      };
    });

    setCelebrationParticles(generatedParticles);
  };

  React.useEffect(() => {
    if (celebrationWord) {
      const timer = setTimeout(() => {
        setCelebrationWord(null);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [celebrationWord]);

  // Filter study cards in current display scope
  const filteredItems = items.filter(item => {
    const matchesFilter = filter === 'All' || item.status === filter;
    const matchesSearch = item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.details.definition.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Calculate 7 days of dynamic mastery stats inside current view scope
  const getChartData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(23, 59, 59, 999);

      const count = items.filter(item => {
        if (item.status !== 'Mastered') return false;
        const masteryTime = item.lastReviewedAt ? new Date(item.lastReviewedAt) : new Date(item.addedAt);
        return masteryTime.getTime() <= date.getTime();
      }).length;

      const label = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      data.push({
        name: label,
        Mastered: count,
      });
    }
    return data;
  };

  const chartData = getChartData();
  const totalScopeMasteredCount = items.filter(i => i.status === 'Mastered').length;

  // Deck selector callbacks
  const handleAddNewDeckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDeckNameInput.trim();
    if (!trimmed) return;
    onAddEmptyDeck(trimmed);
    setNewDeckNameInput('');
  };

  const startRenameWorkflow = (deckId: string, currentVal: string) => {
    setEditingDeckId(deckId);
    setEditingNameValue(currentVal);
  };

  const handleRenameSubmit = (deckId: string) => {
    const trimmed = editingNameValue.trim();
    if (!trimmed) return;
    onRenameDeck(deckId, trimmed);
    setEditingDeckId(null);
  };

  // Checkbox interactions
  const handleToggleSelectWord = (wordId: string, checked: boolean) => {
    if (checked) {
      setSelectedWordIds(prev => [...prev, wordId]);
    } else {
      setSelectedWordIds(prev => prev.filter(id => id !== wordId));
    }
  };

  const handleSelectAllInScope = () => {
    const visibleIds = filteredItems.map(i => i.id);
    const allSelected = visibleIds.every(id => selectedWordIds.includes(id));
    if (allSelected) {
      // Deselect visible
      setSelectedWordIds(prev => prev.filter(id => !visibleIds.includes(id)));
    } else {
      // Select all visible
      const toAdd = visibleIds.filter(id => !selectedWordIds.includes(id));
      setSelectedWordIds(prev => [...prev, ...toAdd]);
    }
  };

  const clearSelection = () => {
    setSelectedWordIds([]);
    setBulkTargetDeckId('');
    setBulkNewDeckName('');
  };

  // Bulk actions triggers
  const executeBulkMove = () => {
    if (selectedWordIds.length === 0 || !bulkTargetDeckId) return;
    onBulkMoveItems(selectedWordIds, activeDeckId, bulkTargetDeckId);
    clearSelection();
  };

  const executeBulkCopy = () => {
    if (selectedWordIds.length === 0 || !bulkTargetDeckId) return;
    onBulkCopyItems(selectedWordIds, activeDeckId, bulkTargetDeckId);
    clearSelection();
  };

  const executeBulkCreateAndMove = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = bulkNewDeckName.trim();
    if (!trimmed || selectedWordIds.length === 0) return;
    onBulkCreateDeckAndMove(selectedWordIds, activeDeckId, trimmed);
    clearSelection();
  };

  // Active deck details label
  const activeDeckObj = decks.find(d => d.id === activeDeckId);
  const activeDeckName = activeDeckId === 'all' ? 'All Saved Words' : (activeDeckObj?.name || 'My Study Deck');

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: STUDY DECKS BOARD */}
      <section className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-3xs space-y-5 select-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black text-gray-950 dark:text-slate-50 uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <Layers className="w-4 h-4 text-amber-500 animate-bounce" />
              Custom Vocabulary Decks ({decks.length})
            </h3>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 font-medium">
              Segment your target terms by exam level (TOEFL, SAT), topics, or customized daily study tags.
            </p>
          </div>

          {/* Quick empty deck addition */}
          <form onSubmit={handleAddNewDeckSubmit} className="flex items-center gap-2">
            <input
              type="text"
              required
              placeholder="Name of new deck..."
              value={newDeckNameInput}
              onChange={(e) => setNewDeckNameInput(e.target.value)}
              className="px-3 py-1.5 bg-gray-50 dark:bg-slate-800 text-xs text-gray-800 dark:text-gray-100 rounded-xl border border-gray-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-amber-500 w-44"
            />
            <button
              id="create-deck-btn"
              type="submit"
              className="px-3 py-1.5 bg-gray-950 hover:bg-black dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              New Deck
            </button>
          </form>
        </div>

        {/* Directory cards horizontal row or flex grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          
          {/* Virtual "All saved terms" options card */}
          <div
            id="deck-card-all"
            onClick={() => {
              onSetActiveDeckId('all');
              clearSelection();
            }}
            className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between min-h-[140px] h-auto pb-4 ${
              activeDeckId === 'all'
                ? 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-400 dark:border-amber-500 shadow-xs'
                : 'bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-950/40 dark:hover:bg-slate-950/70 border-gray-100 dark:border-slate-800/80'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-black text-amber-700 dark:text-amber-400 tracking-wider">Virtual Overlay</span>
                <span className="text-xs font-mono font-bold text-gray-400">{decks.reduce((sum, d) => sum + d.items.length, 0)} words</span>
              </div>
              <h4 className="text-sm font-extrabold text-gray-900 dark:text-slate-100 pt-1.5 flex items-center gap-1.5 font-sans">
                <Layers className="w-4 h-4 text-amber-500" />
                All Decks Combined
              </h4>
            </div>
            <p className="text-[9px] text-gray-400 dark:text-slate-500 italic">Consolidated search & stats review.</p>
          </div>

          {/* User defined named decks map */}
          {decks.map((deck) => {
            const isActive = activeDeckId === deck.id;
            const isEditing = editingDeckId === deck.id;

            return (
              <div
                id={`deck-card-${deck.id}`}
                key={deck.id}
                onClick={() => {
                  if (!isEditing) {
                    onSetActiveDeckId(deck.id);
                    clearSelection();
                  }
                }}
                className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between min-h-[140px] h-auto pb-4 relative ${
                  isActive
                    ? 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-400 dark:border-amber-500 shadow-xs'
                    : 'bg-gray-50/30 hover:bg-gray-50 dark:bg-slate-950/10 dark:hover:bg-slate-800/40 border-gray-200 dark:border-slate-800'
                } ${isEditing ? 'ring-2 ring-amber-500' : 'cursor-pointer'}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono text-gray-400 dark:text-slate-500">Created {new Date(deck.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    <span className="text-xs font-mono font-black text-gray-700 dark:text-slate-300">{deck.items.length} words</span>
                  </div>

                  {isEditing ? (
                    <div className="mt-2 flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-lg border border-gray-200 dark:border-slate-700">
                      <input
                        type="text"
                        value={editingNameValue}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setEditingNameValue(e.target.value)}
                        className="p-1 text-xs font-bold outline-none bg-transparent w-full dark:text-slate-100"
                        placeholder="Deck name..."
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRenameSubmit(deck.id);
                         }}
                        className="p-1 text-emerald-500 hover:text-emerald-600 font-bold text-xs"
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingDeckId(null);
                        }}
                        className="p-1 text-red-400 hover:text-red-500 text-xs"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <h4 className="text-sm font-extrabold text-gray-900 dark:text-slate-100 truncate pt-2 font-sans flex items-center gap-1">
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {deck.name}
                    </h4>
                  )}
                </div>

                {/* Operations button drawers inside each card */}
                <div className="flex items-center justify-between mt-2 select-none" onClick={(e) => e.stopPropagation()}>
                  {deckIdToDeleteConfirm === deck.id ? (
                    <div className="flex flex-col gap-1 w-full bg-red-50/90 dark:bg-red-950/25 border border-red-200/50 dark:border-red-900/40 p-2 rounded-xl animate-fadeIn text-[10px]">
                      <span className="text-red-700 dark:text-red-350 font-black leading-tight text-[9px]">
                        {decks.length === 1 ? 'Clear words inside default deck?' : 'Delete deck and all its words?'}
                      </span>
                      <div className="flex justify-end gap-1.5 font-sans">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteDeck(deck.id);
                            setDeckIdToDeleteConfirm(null);
                          }}
                          className="px-2 py-0.5 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors cursor-pointer text-[9px] font-black"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeckIdToDeleteConfirm(null);
                          }}
                          className="px-2 py-0.5 bg-gray-200 hover:bg-gray-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-350 rounded-md transition-colors cursor-pointer text-[9px] font-black"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Manage</p>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          type="button"
                          id={`download-deck-${deck.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadDeckAsPDF(deck.name, deck.items);
                          }}
                          disabled={deck.items.length === 0}
                          className="p-1.5 text-gray-400 hover:text-amber-505 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-md transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                          title="Download this deck as PDF with flashcards, synonyms, and examples"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          id={`rename-deck-${deck.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            startRenameWorkflow(deck.id, deck.name);
                          }}
                          className="p-1.5 text-gray-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-md transition-colors"
                          title="Rename this custom deck"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          type="button"
                          id={`delete-deck-${deck.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeckIdToDeleteConfirm(deck.id);
                          }}
                          className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors"
                          title="Destroy this deck and content"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: 7-DAY MASTERY PROGRESS GRAPH LINE WIDGET */}
      <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-3xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none">
          <div>
            <h3 className="text-sm font-black text-gray-990 dark:text-slate-50 uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <CheckCircle className="w-4 h-4 text-emerald-500 animate-pulse" />
              7-Day Mastery curve: {activeDeckName}
            </h3>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 mt-0.5 font-medium">
              Daily trajectory tracking items that reached absolute mastery inside the currently viewed layout.
            </p>
          </div>
          <div className="shrink-0 flex items-center">
            <div className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 text-emerald-800 dark:text-emerald-400 text-xs font-black rounded-xl uppercase tracking-wider font-mono">
              Total Mastered: {totalScopeMasteredCount}
            </div>
          </div>
        </div>

        {/* Recharts Graphical Display */}
        <div className="w-full h-48 md:h-56 min-w-0 select-none bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl p-2 border border-slate-100/30 dark:border-slate-850">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <LineChart data={chartData} margin={{ top: 12, right: 12, left: -25, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eaeaea" className="dark:stroke-slate-800/40" />
              <XAxis 
                dataKey="name" 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }}
                dy={8}
              />
              <YAxis 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }}
                allowDecimals={false}
                dx={-4}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '11px',
                  fontFamily: 'Inter, sans-serif',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
                labelStyle={{ fontWeight: 'bold', color: '#10b981', marginBottom: '2px' }}
              />
              <Line 
                type="monotone" 
                dataKey="Mastered" 
                stroke="#10b981" 
                strokeWidth={3.5}
                activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2, fill: '#ffffff' }}
                dot={{ r: 3.5, fill: '#10b981', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>


      
      {/* SECTION 3: SEARCH, CARD SELECTORS AND FILTERS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-150 dark:border-slate-850 shadow-3xs">
        {/* Search Input */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input
            id="vocab-search"
            type="text"
            placeholder={`Search within ${activeDeckName}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-xl border border-gray-200 dark:border-slate-800 outline-hidden focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-xs font-medium placeholder-slate-400 dark:placeholder-slate-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'New', 'Learning', 'Mastered'] as const).map((status) => {
            const count = status === 'All' 
              ? items.length 
              : items.filter(i => i.status === status).length;
            
            const badgeClasses = {
              All: filter === 'All' ? 'bg-gray-950 text-white dark:bg-slate-100 dark:text-slate-950' : 'bg-gray-100 hover:bg-gray-1.5 dark:bg-slate-800 dark:text-slate-300',
              New: filter === 'New' ? 'bg-blue-600 text-white animate-pulse' : 'bg-blue-50/50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
              Learning: filter === 'Learning' ? 'bg-amber-600 text-white' : 'bg-amber-50/50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
              Mastered: filter === 'Mastered' ? 'bg-emerald-600 text-white' : 'bg-emerald-50/50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
            };

            return (
              <button
                id={`filter-${status}`}
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${badgeClasses[status]}`}
              >
                {status} ({count})
              </button>
            );
          })}

          <button
            type="button"
            id="download-active-deck-pdf animate-fadeIn"
            onClick={() => downloadDeckAsPDF(activeDeckName, items)}
            disabled={items.length === 0}
            className="ml-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-3xs"
            title={`Download "${activeDeckName}" as a beautifully formatted workbook PDF`}
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* ACTIVE MULTI-SELECT WORD ACTION DRAWER */}
      {selectedWordIds.length > 0 && (
        <div className="bg-slate-900 border border-slate-850 dark:bg-slate-950 text-white p-5 rounded-3xl flex flex-col xl:flex-row items-center justify-between gap-5 shadow-lg select-none animate-fadeIn">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500 rounded-2xl text-slate-950">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight">{selectedWordIds.length} Selected Vocabulary Words</p>
              <p className="text-[10px] text-gray-400 font-medium">You can bulk move or copy selected vocabulary words into any existing or new named deck.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            {/* Target select options */}
            <div className="flex items-center gap-1 bg-slate-800 dark:bg-slate-900 p-1 rounded-xl border border-slate-700 w-full md:w-auto">
              <select
                value={bulkTargetDeckId}
                onChange={(e) => setBulkTargetDeckId(e.target.value)}
                className="px-2 py-1.5 bg-transparent text-xs font-bold focus:outline-none text-white w-full md:w-48"
              >
                <option value="" className="text-slate-950">Choose target deck...</option>
                {decks.filter(d => d.id !== activeDeckId).map(d => (
                  <option key={d.id} value={d.id} className="text-slate-950">{d.name} ({d.items.length})</option>
                ))}
              </select>
              
              <button
                onClick={executeBulkMove}
                disabled={!bulkTargetDeckId}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[10px] uppercase rounded-lg disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Move className="w-3 h-3" />
                Move
              </button>
              <button
                onClick={executeBulkCopy}
                disabled={!bulkTargetDeckId}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-650 text-white font-black text-[10px] uppercase rounded-lg disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>

            {/* Target new deck addition */}
            <form onSubmit={executeBulkCreateAndMove} className="flex items-center gap-1 bg-slate-800 dark:bg-slate-900 p-1 rounded-xl border border-slate-700 w-full md:w-auto">
              <input
                type="text"
                placeholder="Bulk to New Deck name..."
                value={bulkNewDeckName}
                onChange={(e) => setBulkNewDeckName(e.target.value)}
                className="px-2.5 py-1 text-xs outline-none bg-transparent text-white w-full md:w-40"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-white text-slate-950 font-bold text-[10px] uppercase rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                Create & Move
              </button>
            </form>

            <button
              onClick={clearSelection}
              className="px-3 py-2 text-xs text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* SECTION 4: CARDS DECK GRID DISPLAY */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white/60 dark:bg-slate-900/40 border border-dashed border-gray-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center space-y-3">
          <BookOpen className="w-10 h-10 text-gray-300 dark:text-slate-700 animate-pulse" />
          <h3 className="font-semibold text-gray-700 dark:text-slate-200">No words found in layout</h3>
          <p className="text-xs text-gray-500 dark:text-slate-400 max-w-sm px-4">
            {items.length === 0 
              ? `There are no words currently populated inside the "${activeDeckName}" deck.` 
              : "No saved items match your custom search keyword or filter tab."
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          
          {/* Header check status select list */}
          <div className="flex items-center justify-between px-2 text-xs text-gray-400 select-none">
            <button
              onClick={handleSelectAllInScope}
              className="flex items-center space-x-1.5 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
            >
              {filteredItems.every(id => selectedWordIds.includes(id.id)) ? (
                <CheckSquare className="w-4 h-4 text-amber-500" />
              ) : (
                <Square className="w-4 h-4 text-gray-300 dark:text-slate-705" />
              )}
              <span className="font-bold">Select All Visible ({filteredItems.length} words)</span>
            </button>
            <span className="font-mono tracking-wide text-[10px]">Active Deck Scope: {activeDeckName}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const matchesSelection = selectedWordIds.includes(item.id);
              const statusStyles = {
                New: "bg-blue-100 text-blue-805 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900",
                Learning: "bg-amber-100 text-amber-808 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900/50",
                Mastered: "bg-emerald-100 text-emerald-808 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900"
              };

              return (
                <div 
                  id={`vocab-card-${item.id}`}
                  key={item.id}
                  className={`bg-white dark:bg-slate-900 rounded-3xl border shadow-3xs transition-all duration-300 p-5 flex flex-col justify-between space-y-4 hover:shadow-sm ${
                    matchesSelection 
                      ? 'border-amber-400 dark:border-amber-500 bg-amber-500/5 ring-1 ring-amber-400/30' 
                      : 'border-gray-100 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/50'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={matchesSelection}
                          onChange={(e) => handleToggleSelectWord(item.id, e.target.checked)}
                          className="w-4 h-4 rounded-md border-gray-300 dark:border-slate-700 text-amber-500 focus:ring-amber-500 cursor-pointer accent-amber-500 bg-transparent"
                        />
                        <span className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold border ${statusStyles[item.status]}`}>
                          {item.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <AudioPronounce text={item.word} size="sm" />
                        <button
                          id={`delete-vocab-${item.id}`}
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                          title="Remove word from deck"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Word and IPA */}
                    <div className="mt-3">
                      <h4 className="text-xl font-black font-sans text-gray-905 dark:text-slate-50 tracking-tight">{item.word}</h4>
                      {item.details.ipa && (
                        <span className="text-xs text-gray-500 dark:text-slate-400 font-mono italic block mt-0.5">{item.details.ipa}</span>
                      )}
                    </div>

                    {/* Definition */}
                    <p className="text-xs text-gray-600 dark:text-slate-300 mt-3 line-clamp-3 leading-relaxed">
                      {item.details.definition}
                    </p>

                    {/* Synonyms */}
                    {item.details.synonyms && item.details.synonyms.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1">
                        <span className="text-[9px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider mr-1">Synonyms:</span>
                        {item.details.synonyms.slice(0, 3).map((syn, index) => (
                          <span key={index} className="px-2 py-0.5 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-md text-[10px] text-gray-600 dark:text-slate-350">
                            {syn}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-100 dark:border-slate-800 space-y-3.5">
                    
                    {/* Dates block */}
                    <div className="flex items-center justify-between text-[10px] text-gray-400 dark:text-slate-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>Added {new Date(item.addedAt).toLocaleDateString()}</span>
                      </div>
                      {item.lastReviewedAt && (
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>Reviewed {new Date(item.lastReviewedAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Fast intra-deck transfer action drawer */}
                    <div className="flex items-center justify-between text-[10px] select-none pt-1">
                      <span className="text-gray-400 font-bold uppercase tracking-wider">Transfer word:</span>
                      <select
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') return;
                          
                          if (val.startsWith('move-')) {
                            const destId = val.replace('move-', '');
                            onMoveItemToDeck(item.id, activeDeckId, destId);
                          } else if (val.startsWith('copy-')) {
                            const destId = val.replace('copy-', '');
                            onCopyItemToDeck(item.id, activeDeckId, destId);
                          }
                          e.target.value = ''; // Reset select box
                        }}
                        className="px-2 py-1 bg-gray-50 dark:bg-slate-800 text-[10px] font-bold border border-gray-200 dark:border-slate-700 rounded-lg text-gray-500 focus:outline-none dark:text-slate-350 cursor-pointer max-w-28"
                      >
                        <option value="">Choose tag...</option>
                        <optgroup label="Move word to:">
                          {decks.filter(d => d.id !== activeDeckId).map(d => (
                            <option key={`move-${d.id}`} value={`move-${d.id}`}>{d.name}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Copy word to:">
                          {decks.filter(d => d.id !== activeDeckId).map(d => (
                            <option key={`copy-${d.id}`} value={`copy-${d.id}`}>{d.name}</option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {/* Mastery adjustment buttons inside cards */}
                    <div className="pt-2 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">Mastery:</span>
                      <div className="flex gap-1">
                        {(['New', 'Learning', 'Mastered'] as const).map((st) => (
                          <button
                            id={`set-mastery-${item.id}-${st}`}
                            key={st}
                            onClick={() => {
                              if (st === 'Mastered' && item.status !== 'Mastered') {
                                handleTriggerCelebration(item.id, item.word);
                              }
                              onUpdateStatus(item.id, st);
                            }}
                            className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold cursor-pointer transition-colors ${
                              item.status === st
                                ? 'bg-gray-150 border border-gray-300 text-gray-900 dark:bg-slate-850 dark:border-slate-700 dark:text-white'
                                : 'bg-gray-50 hover:bg-gray-100 dark:bg-slate-900/75 dark:hover:bg-slate-800/80 border border-transparent text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AnimatePresence>
        {celebrationWord && (
          <div 
            className="fixed inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
            style={{ zIndex: 9999 }}
          >
            {/* Dark background fade */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950 block pointer-events-auto"
            />

            {/* Confetti Explosion Hub */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 flex items-center justify-center">
              {celebrationParticles.map((p) => {
                if (p.shape === 'triangle') {
                  return (
                    <motion.div
                      key={p.id}
                      className="absolute pointer-events-none"
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                      animate={{
                        x: p.x,
                        y: p.y,
                        scale: [0, p.scale, p.scale, 0],
                        opacity: [1, 1, 0.7, 0],
                        rotate: p.rotate,
                      }}
                      transition={{
                        duration: 1.9,
                        ease: "easeOut",
                        delay: p.delay,
                      }}
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: `${p.size / 2}px solid transparent`,
                        borderRight: `${p.size / 2}px solid transparent`,
                        borderBottom: `${p.size}px solid ${p.color}`,
                        backgroundColor: 'transparent'
                      }}
                    />
                  );
                }

                if (p.shape === 'square') {
                  return (
                    <motion.div
                      key={p.id}
                      className="absolute pointer-events-none"
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                      animate={{
                        x: p.x,
                        y: p.y,
                        scale: [0, p.scale, p.scale, 0],
                        opacity: [1, 1, 0.7, 0],
                        rotate: p.rotate,
                      }}
                      transition={{
                        duration: 1.9,
                        ease: "easeOut",
                        delay: p.delay,
                      }}
                      style={{
                        backgroundColor: p.color,
                        width: p.size,
                        height: p.size,
                        borderRadius: '2px',
                      }}
                    />
                  );
                }

                return (
                  <motion.div
                    key={p.id}
                    className="absolute pointer-events-none"
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      scale: [0, p.scale, p.scale, 0],
                      opacity: [1, 1, 0.7, 0],
                      rotate: p.rotate,
                    }}
                    transition={{
                      duration: 1.9,
                      ease: "easeOut",
                      delay: p.delay,
                    }}
                    style={{
                      backgroundColor: p.color,
                      width: p.size,
                      height: p.size,
                      borderRadius: '50%',
                    }}
                  />
                );
              })}
            </div>

            {/* Central Celebration Card Modal */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotate: -5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.85, opacity: 0, rotate: 5, transition: { duration: 0.25 } }}
              transition={{ type: "spring", damping: 14, stiffness: 120 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-4xl shadow-2xl text-center space-y-5 max-w-sm w-[90%] mx-auto relative z-50 flex flex-col items-center pointer-events-auto"
            >
              {/* Giant checkmark badge with custom wave animation */}
              <div className="relative">
                <motion.div
                  initial={{ scale: 0.5 }}
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  className="absolute inset-0 bg-emerald-500/20 rounded-full blur-md"
                />
                <div className="relative bg-gradient-to-tr from-emerald-500 to-teal-400 p-5 rounded-full text-white shadow-lg flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 stroke-[2.5]" />
                </div>
              </div>

              {/* Title & Celebration Banner */}
              <div className="space-y-1 select-none">
                <span className="text-[10px] uppercase font-mono tracking-widest text-amber-500 font-extrabold block">
                  Vocabulary Level Up! 🏆
                </span>
                <h4 className="text-sm font-black text-rose-500 dark:text-rose-400 uppercase tracking-wide">
                  Word Mastered
                </h4>
              </div>

              {/* Word Display with glowing background */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 px-6 py-3.5 rounded-2xl w-full">
                <span className="text-2xl font-black text-slate-800 dark:text-white tracking-tight uppercase">
                  {celebrationWord.word}
                </span>
              </div>

              {/* Message of support */}
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal font-sans">
                Excellent! This word is officially added to your mastered list. Keep review intervals high to solidify memories.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
