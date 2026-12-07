import React, { useMemo, useState } from 'react';
import { Bookmark, Eye, EyeOff, Play, Search } from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import { DifficultyBadge } from '../components/common/DifficultyBadge';
import { GoldButton } from '../components/common/GoldButton';
import { SanctuaryCard } from '../components/common/SanctuaryCard';

interface BookmarksPageProps {
  onStudyBookmarked: () => void;
}

export const BookmarksPage: React.FC<BookmarksPageProps> = ({ onStudyBookmarked }) => {
  const { state, toggleBookmark } = useFlashmind();
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const bookmarkedCards = useMemo(
    () => state.flashcards.filter((c) => c.bookmarked),
    [state.flashcards]
  );

  const subjects = useMemo(
    () => Array.from(new Set(bookmarkedCards.map((c) => c.subject))).sort(),
    [bookmarkedCards]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookmarkedCards.filter((c) => {
      if (subjectFilter !== 'all' && c.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        c.question.toLowerCase().includes(q) ||
        c.answer.toLowerCase().includes(q) ||
        c.topic.toLowerCase().includes(q)
      );
    });
  }, [bookmarkedCards, query, subjectFilter]);

  return (
    <div className="space-y-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
            Bookmarks
          </h1>
          <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
            {bookmarkedCards.length} saved flashcards marked for quick recall.
          </p>
        </div>

        <GoldButton
          variant="solid"
          disabled={bookmarkedCards.length === 0}
          onClick={onStudyBookmarked}
        >
          <Play className="h-4 w-4" />
          <span>Study Bookmarked</span>
        </GoldButton>
      </div>

      <SanctuaryCard className="p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-1 min-w-[200px] items-center gap-2 rounded-lg border border-[#987546]/40 bg-[var(--surface-input)] px-3 py-2">
            <Search className="h-4 w-4 text-[#C49A55]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bookmarked cards..."
              className="w-full bg-transparent text-xs sm:text-sm text-[var(--text-ivory)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter bookmarks by subject"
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

      {filtered.length === 0 ? (
        <SanctuaryCard className="p-10 text-center">
          <p className="font-cormorant text-xl text-[var(--text-cream)]">
            {bookmarkedCards.length === 0
              ? 'No bookmarked flashcards yet. Bookmark cards in Study Room or My Flashcards.'
              : 'No bookmarked cards match your filter.'}
          </p>
        </SanctuaryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((card) => {
            const revealed = Boolean(revealedIds[card.id]);
            return (
              <SanctuaryCard key={card.id} cornerAccents className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={card.difficulty} />
                    <span className="text-xs font-medium text-[#C49A55]">{card.subject}</span>
                    <span className="text-xs text-[var(--text-muted)]">· {card.topic}</span>
                  </div>

                  <button
                    type="button"
                    aria-label="Remove bookmark"
                    onClick={() => toggleBookmark(card.id)}
                    className="rounded-md p-1.5 text-[#D8B779] hover:bg-[#A65D58]/20 hover:text-[#D68B86] cursor-pointer"
                  >
                    <Bookmark className="h-4 w-4" fill="currentColor" />
                  </button>
                </div>

                <h3 className="text-sm font-medium leading-relaxed text-[var(--text-ivory)]">
                  {card.question}
                </h3>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C49A55] hover:text-[#D8B779] cursor-pointer"
                  >
                    {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{revealed ? 'Hide Answer' : 'Reveal Answer'}</span>
                  </button>

                  {revealed && (
                    <p className="mt-2 rounded-lg border border-[#987546]/30 bg-black/20 p-3 text-xs leading-relaxed text-[var(--text-cream)]">
                      {card.answer}
                    </p>
                  )}
                </div>
              </SanctuaryCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
