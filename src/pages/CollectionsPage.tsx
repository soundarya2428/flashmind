import React, { useMemo, useState } from 'react';
import { FolderPlus, HelpCircle, Pencil, Play, Search, Trash2 } from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import type { Collection } from '../types/flashmind';
import { getCollectionProgress } from '../utils/analytics';
import { CollectionIcon } from '../components/common/CollectionIcon';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { GoldButton } from '../components/common/GoldButton';
import { ProgressBar } from '../components/common/ProgressBar';
import { SanctuaryCard } from '../components/common/SanctuaryCard';
import { CollectionModal } from '../components/modals/CollectionModal';

interface CollectionsPageProps {
  onStudyCollection: (collectionId: string) => void;
  onQuizCollection: (collectionId: string) => void;
  onViewCollectionCards: (collectionId: string) => void;
}

export const CollectionsPage: React.FC<CollectionsPageProps> = ({
  onStudyCollection,
  onQuizCollection,
  onViewCollectionCards,
}) => {
  const { state, createCollection, updateCollection, deleteCollection } = useFlashmind();
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [deleting, setDeleting] = useState<Collection | null>(null);

  const subjects = useMemo(
    () => Array.from(new Set(state.collections.map((c) => c.subject))).sort(),
    [state.collections]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.collections.filter((col) => {
      if (subjectFilter !== 'all' && col.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        col.title.toLowerCase().includes(q) ||
        col.subject.toLowerCase().includes(q) ||
        col.description.toLowerCase().includes(q)
      );
    });
  }, [state.collections, query, subjectFilter]);

  return (
    <div className="space-y-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
            My Collections
          </h1>
          <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
            Curated volumes of knowledge organized by discipline.
          </p>
        </div>

        <GoldButton
          variant="solid"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <FolderPlus className="h-4 w-4" />
          <span>New Collection</span>
        </GoldButton>
      </div>

      {/* Filters */}
      <SanctuaryCard className="p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2">
            <Search className="h-4 w-4 text-[#C49A55]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search collections..."
              className="w-full bg-transparent text-xs sm:text-sm text-[var(--text-ivory)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter collections by subject"
            className="rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2 text-xs sm:text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          >
            <option value="all" className="bg-[#19191E]">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub} className="bg-[#19191E]">
                {sub}
              </option>
            ))}
          </select>
        </div>
      </SanctuaryCard>

      {/* Collection Grid */}
      {filtered.length === 0 ? (
        <SanctuaryCard className="p-10 text-center">
          <p className="font-cormorant text-xl text-[var(--text-cream)]">
            No collections match your filter.
          </p>
        </SanctuaryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((col) => {
            const stats = getCollectionProgress(col.id, state.flashcards);
            return (
              <SanctuaryCard key={col.id} cornerAccents className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#987546]/55 bg-[#111318]/80 text-[#D8B779]">
                        <CollectionIcon iconKey={col.iconKey} className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C49A55]">
                          {col.subject}
                        </span>
                        <h2 className="font-cormorant text-xl font-semibold leading-tight text-[var(--text-ivory)]">
                          {col.title}
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${col.title}`}
                        onClick={() => {
                          setEditing(col);
                          setModalOpen(true);
                        }}
                        className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[#C49A55]/15 hover:text-[#D8B779] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${col.title}`}
                        onClick={() => setDeleting(col)}
                        className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[#A65D58]/20 hover:text-[#D68B86] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {col.description || 'Structured flashcard study deck.'}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">
                        {stats.total} {stats.total === 1 ? 'card' : 'cards'} · {stats.mastered} mastered
                      </span>
                      <span className="font-medium text-[var(--text-cream)] tabular-nums">
                        {stats.percent}%
                      </span>
                    </div>
                    <ProgressBar percentage={stats.percent} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <GoldButton
                      variant="solid"
                      size="sm"
                      disabled={stats.total === 0}
                      onClick={() => onStudyCollection(col.id)}
                      className="flex-1"
                    >
                      <Play className="h-3 w-3" />
                      <span>Study</span>
                    </GoldButton>
                    <GoldButton
                      variant="outline"
                      size="sm"
                      disabled={stats.total === 0}
                      onClick={() => onQuizCollection(col.id)}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Quiz</span>
                    </GoldButton>
                    <GoldButton
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewCollectionCards(col.id)}
                    >
                      Cards
                    </GoldButton>
                  </div>
                </div>
              </SanctuaryCard>
            );
          })}
        </div>
      )}

      <CollectionModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSave={(data) => {
          if (editing) {
            updateCollection(editing.id, data);
          } else {
            createCollection(data);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Collection"
        message={`Are you sure you want to delete "${deleting?.title}" and all of its flashcards? This action cannot be undone.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteCollection(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
};
