import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Pencil,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import type { Difficulty, Flashcard } from '../types/flashmind';
import { exportFlashcardsToCsv } from '../utils/csv';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { DifficultyBadge } from '../components/common/DifficultyBadge';
import { GoldButton } from '../components/common/GoldButton';
import { SanctuaryCard } from '../components/common/SanctuaryCard';
import { CsvImportModal } from '../components/modals/CsvImportModal';
import { FlashcardModal } from '../components/modals/FlashcardModal';

interface FlashcardsPageProps {
  initialCollectionFilter?: string;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({
  initialCollectionFilter = 'all',
}) => {
  const {
    state,
    createFlashcard,
    updateFlashcard,
    deleteFlashcard,
    toggleBookmark,
    importCsvCards,
  } = useFlashmind();

  const [query, setQuery] = useState('');
  const [collectionFilter, setCollectionFilter] = useState(initialCollectionFilter);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'alpha' | 'shuffled'>('recent');
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [deletingCard, setDeletingCard] = useState<Flashcard | null>(null);

  const subjects = useMemo(
    () => Array.from(new Set(state.flashcards.map((c) => c.subject))).sort(),
    [state.flashcards]
  );

  const collectionTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of state.collections) map.set(c.id, c.title);
    return map;
  }, [state.collections]);

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.flashcards.filter((c) => {
      if (collectionFilter !== 'all' && c.collectionId !== collectionFilter) return false;
      if (subjectFilter !== 'all' && c.subject !== subjectFilter) return false;
      if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        c.question.toLowerCase().includes(q) ||
        c.answer.toLowerCase().includes(q) ||
        c.topic.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.question.localeCompare(b.question));
    }
    if (sortBy === 'shuffled') {
      const copy = [...list];
      // Deterministic Fisher-Yates seeded by shuffleSeed
      let seed = shuffleSeed + 1;
      for (let i = copy.length - 1; i > 0; i--) {
        seed = (seed * 9301 + 49297) % 233280;
        const j = Math.floor((seed / 233280) * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [state.flashcards, query, collectionFilter, subjectFilter, difficultyFilter, sortBy, shuffleSeed]);

  const handleExportCsv = () => {
    const csv = exportFlashcardsToCsv(filteredCards);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flashmind-cards.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
            My Flashcards
          </h1>
          <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
            {filteredCards.length} of {state.flashcards.length} cards displayed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GoldButton variant="outline" size="sm" onClick={() => setCsvModalOpen(true)}>
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
          </GoldButton>
          <GoldButton variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </GoldButton>
          <GoldButton
            variant="solid"
            size="sm"
            onClick={() => {
              setEditingCard(null);
              setCardModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Flashcard</span>
          </GoldButton>
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <SanctuaryCard className="p-3.5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex items-center gap-2 rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2 lg:col-span-2">
            <Search className="h-4 w-4 shrink-0 text-[#C49A55]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions, answers, topics..."
              className="w-full bg-transparent text-xs sm:text-sm text-[var(--text-ivory)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={collectionFilter}
            onChange={(e) => setCollectionFilter(e.target.value)}
            aria-label="Filter by collection"
            className="rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2 text-xs text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          >
            <option value="all" className="bg-[#19191E]">All Collections</option>
            {state.collections.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#19191E]">
                {c.title}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2 text-xs text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          >
            <option value="all" className="bg-[#19191E]">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub} className="bg-[#19191E]">
                {sub}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'all' | Difficulty)}
              aria-label="Filter by difficulty"
              className="flex-1 rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2 text-xs text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
            >
              <option value="all" className="bg-[#19191E]">All Difficulties</option>
              <option value="easy" className="bg-[#19191E]">Easy</option>
              <option value="medium" className="bg-[#19191E]">Medium</option>
              <option value="hard" className="bg-[#19191E]">Hard</option>
            </select>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)]">Sort:</span>
            <button
              type="button"
              onClick={() => setSortBy('recent')}
              className={`rounded-full px-2.5 py-1 cursor-pointer ${
                sortBy === 'recent'
                  ? 'bg-[#C49A55]/20 text-[#D8B779]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-ivory)]'
              }`}
            >
              Recently Created
            </button>
            <button
              type="button"
              onClick={() => setSortBy('alpha')}
              className={`rounded-full px-2.5 py-1 cursor-pointer ${
                sortBy === 'alpha'
                  ? 'bg-[#C49A55]/20 text-[#D8B779]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-ivory)]'
              }`}
            >
              Alphabetical
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSortBy('shuffled');
              setShuffleSeed((s) => s + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#987546]/40 px-3 py-1 text-xs text-[var(--text-cream)] hover:border-[#C49A55] cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#C49A55]" />
            <span>Shuffle</span>
          </button>
        </div>
      </SanctuaryCard>

      {/* Flashcard List */}
      {filteredCards.length === 0 ? (
        <SanctuaryCard className="p-10 text-center">
          <p className="font-cormorant text-xl text-[var(--text-cream)]">
            No flashcards match your current filters.
          </p>
        </SanctuaryCard>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filteredCards.map((card) => (
            <SanctuaryCard key={card.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <DifficultyBadge difficulty={card.difficulty} />
                    <span className="text-[11px] font-medium text-[#C49A55]">
                      {collectionTitleMap.get(card.collectionId) ?? card.subject}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">· {card.topic}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={card.bookmarked ? 'Remove bookmark' : 'Bookmark card'}
                      onClick={() => toggleBookmark(card.id)}
                      className={`rounded-md p-1.5 cursor-pointer ${
                        card.bookmarked
                          ? 'text-[#D8B779]'
                          : 'text-[var(--text-muted)] hover:text-[#D8B779]'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={card.bookmarked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      aria-label="Edit flashcard"
                      onClick={() => {
                        setEditingCard(card);
                        setCardModalOpen(true);
                      }}
                      className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[#C49A55]/15 hover:text-[#D8B779] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete flashcard"
                      onClick={() => setDeletingCard(card)}
                      className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[#A65D58]/20 hover:text-[#D68B86] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-medium leading-snug text-[var(--text-ivory)]">
                  {card.question}
                </h3>
                <p className="mt-2 border-t border-[var(--border-subtle)] pt-2 text-xs leading-relaxed text-[var(--text-cream)]/85">
                  {card.answer}
                </p>
              </div>
            </SanctuaryCard>
          ))}
        </div>
      )}

      <FlashcardModal
        open={cardModalOpen}
        editing={editingCard}
        collections={state.collections}
        defaultCollectionId={collectionFilter !== 'all' ? collectionFilter : undefined}
        onClose={() => setCardModalOpen(false)}
        onSave={(data) => {
          if (editingCard) {
            updateFlashcard(editingCard.id, data);
          } else {
            createFlashcard(data);
          }
        }}
      />

      <CsvImportModal
        open={csvModalOpen}
        collections={state.collections}
        onClose={() => setCsvModalOpen(false)}
        onImport={(colId, rows) => importCsvCards(colId, rows)}
      />

      <ConfirmDialog
        open={Boolean(deletingCard)}
        title="Delete Flashcard"
        message={`Are you sure you want to permanently delete "${deletingCard?.question}"?`}
        onCancel={() => setDeletingCard(null)}
        onConfirm={() => {
          if (deletingCard) deleteFlashcard(deletingCard.id);
          setDeletingCard(null);
        }}
      />
    </div>
  );
};
