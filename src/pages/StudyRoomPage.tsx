import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  X,
} from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import { DifficultyBadge } from '../components/common/DifficultyBadge';
import { GoldButton } from '../components/common/GoldButton';
import { ProgressBar } from '../components/common/ProgressBar';
import { SanctuaryCard } from '../components/common/SanctuaryCard';

interface StudyRoomPageProps {
  initialCollectionId: string; // collection id | 'all' | 'bookmarks'
}

export const StudyRoomPage: React.FC<StudyRoomPageProps> = ({ initialCollectionId }) => {
  const { state, toggleBookmark, reviewFlashcard, recordStudySession } = useFlashmind();

  const [sourceId, setSourceId] = useState(initialCollectionId || 'all');
  const [deckIds, setDeckIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ known: 0, unknown: 0 });
  const [sessionComplete, setSessionComplete] = useState(false);

  useEffect(() => {
    setSourceId(initialCollectionId || 'all');
  }, [initialCollectionId]);

  const baseCards = useMemo(() => {
    if (sourceId === 'bookmarks') {
      return state.flashcards.filter((c) => c.bookmarked);
    }
    if (sourceId === 'all') {
      return state.flashcards;
    }
    return state.flashcards.filter((c) => c.collectionId === sourceId);
  }, [state.flashcards, sourceId]);

  // Reset deck order when source selection changes
  useEffect(() => {
    const ids = baseCards.map((c) => c.id);
    if (state.preferences.shuffleByDefault) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    setDeckIds(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionStats({ known: 0, unknown: 0 });
    setSessionComplete(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceId]);

  const cardMap = useMemo(() => {
    const m = new Map(state.flashcards.map((c) => [c.id, c]));
    return m;
  }, [state.flashcards]);

  const orderedDeck = useMemo(
    () => deckIds.map((id) => cardMap.get(id)).filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [deckIds, cardMap]
  );

  const currentCard = orderedDeck[currentIndex] ?? null;

  const handleShuffle = useCallback(() => {
    setDeckIds((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 < orderedDeck.length) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [currentIndex, orderedDeck.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const handleRate = useCallback(
    (rating: 'known' | 'unknown') => {
      if (!currentCard) return;
      reviewFlashcard(currentCard.id, rating, 'study');
      const nextStats = {
        known: sessionStats.known + (rating === 'known' ? 1 : 0),
        unknown: sessionStats.unknown + (rating === 'unknown' ? 1 : 0),
      };
      setSessionStats(nextStats);

      if (currentIndex + 1 < orderedDeck.length) {
        setCurrentIndex((i) => i + 1);
        setIsFlipped(false);
      } else {
        const colLabel =
          sourceId === 'bookmarks'
            ? 'Bookmarked Cards'
            : sourceId === 'all'
              ? 'All Flashcards'
              : state.collections.find((c) => c.id === sourceId)?.title;
        recordStudySession(
          sourceId === 'bookmarks' ? 'bookmarks' : sourceId,
          nextStats.known + nextStats.unknown,
          nextStats.known,
          nextStats.unknown,
          colLabel
        );
        setSessionComplete(true);
      }
    },
    [
      currentCard,
      currentIndex,
      orderedDeck.length,
      recordStudySession,
      reviewFlashcard,
      sessionStats.known,
      sessionStats.unknown,
      sourceId,
      state.collections,
    ]
  );

  // Keyboard Navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (sessionComplete || !currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleBookmark(currentCard.id);
      } else if (e.key === '1' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleRate('known');
      } else if (e.key === '2' || e.key.toLowerCase() === 'u') {
        e.preventDefault();
        handleRate('unknown');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, handleNext, handlePrev, handleRate, sessionComplete, toggleBookmark]);

  const progressPct =
    orderedDeck.length === 0 ? 0 : Math.round(((currentIndex + 1) / orderedDeck.length) * 100);

  return (
    <div className="space-y-5 py-3">
      {/* Header & Deck Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
            Study Room
          </h1>
          <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
            Focused recall with keyboard shortcuts (Space flip, ←/→ navigate, 1 Known, 2 Unknown).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={sourceId}
            onChange={(e) => setSourceId(e.target.value)}
            aria-label="Select study deck"
            className="rounded-lg border border-[#987546]/50 bg-[var(--surface-input)] px-3 py-2 text-xs sm:text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
          >
            <option value="all" className="bg-[#19191E]">All Flashcards ({state.flashcards.length})</option>
            <option value="bookmarks" className="bg-[#19191E]">
              Bookmarked Cards ({state.flashcards.filter((c) => c.bookmarked).length})
            </option>
            {state.collections.map((col) => (
              <option key={col.id} value={col.id} className="bg-[#19191E]">
                {col.title}
              </option>
            ))}
          </select>

          <GoldButton variant="outline" size="sm" onClick={handleShuffle} disabled={orderedDeck.length < 2}>
            <Shuffle className="h-3.5 w-3.5" />
            <span>Shuffle</span>
          </GoldButton>
        </div>
      </div>

      {orderedDeck.length === 0 ? (
        <SanctuaryCard className="p-10 text-center">
          <p className="font-cormorant text-2xl text-[var(--text-ivory)]">
            No flashcards available in this selection.
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Choose another collection or add cards in My Flashcards.
          </p>
        </SanctuaryCard>
      ) : sessionComplete ? (
        <SanctuaryCard variant="brown" cornerAccents className="mx-auto max-w-xl p-8 text-center">
          <h2 className="font-cinzel text-2xl font-semibold text-[var(--text-ivory)]">
            Study Session Complete
          </h2>
          <p className="font-cormorant mt-1 text-lg italic text-[var(--text-cream)]">
            Every card reviewed strengthens your sanctuary.
          </p>

          <div className="my-6 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#987546]/35 bg-black/25 p-3">
              <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)]">
                {sessionStats.known + sessionStats.unknown}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">Reviewed</p>
            </div>
            <div className="rounded-lg border border-[#788C72]/45 bg-[#788C72]/15 p-3">
              <p className="font-cormorant text-2xl font-semibold text-[#9BB494]">
                {sessionStats.known}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">Known</p>
            </div>
            <div className="rounded-lg border border-[#A65D58]/45 bg-[#A65D58]/15 p-3">
              <p className="font-cormorant text-2xl font-semibold text-[#D68B86]">
                {sessionStats.unknown}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">Unknown</p>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <GoldButton
              variant="solid"
              onClick={() => {
                setCurrentIndex(0);
                setIsFlipped(false);
                setSessionStats({ known: 0, unknown: 0 });
                setSessionComplete(false);
              }}
            >
              Study Deck Again
            </GoldButton>
          </div>
        </SanctuaryCard>
      ) : (
        currentCard && (
          <div className="mx-auto max-w-2xl space-y-5">
            {/* Progress Bar + Card Number */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--text-cream)]">
                <span>
                  Card <strong className="text-[#D8B779]">{currentIndex + 1}</strong> of{' '}
                  {orderedDeck.length}
                </span>
                <span>
                  Known: {sessionStats.known} · Unknown: {sessionStats.unknown}
                </span>
              </div>
              <ProgressBar percentage={progressPct} />
            </div>

            {/* Warm Parchment Central 3D Flip Card */}
            <div className="perspective-1200">
              <motion.div
                className="relative min-h-[330px] w-full cursor-pointer preserve-3d"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setIsFlipped((f) => !f)}
              >
                {/* FRONT — Warm Parchment */}
                <div
                  className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#987546] p-6 sm:p-8 shadow-2xl"
                  style={{
                    background: 'linear-gradient(155deg, #F6EFE2 0%, #ECE0CA 100%)',
                    color: '#1D1B18',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-[#987546]/50 bg-[#987546]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#5C4527]">
                        {currentCard.subject} · {currentCard.topic}
                      </span>
                      <DifficultyBadge difficulty={currentCard.difficulty} />
                    </div>

                    <button
                      type="button"
                      aria-label={currentCard.bookmarked ? 'Remove bookmark' : 'Bookmark card'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(currentCard.id);
                      }}
                      className="rounded-full p-2 text-[#7A5B32] hover:bg-[#987546]/15 cursor-pointer"
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={currentCard.bookmarked ? '#987546' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="my-auto py-4 text-center">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7B6242]">
                      Question
                    </p>
                    <h2 className="font-cormorant text-2xl font-semibold leading-snug text-[#1B1916] sm:text-3xl">
                      {currentCard.question}
                    </h2>
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#987546] bg-[#19191E] px-5 py-2 text-xs font-medium text-[#F3EBDD] hover:bg-[#2A2622] cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5 text-[#D8B779]" />
                      <span>Show Answer</span>
                    </button>
                  </div>
                </div>

                {/* BACK — Warm Ivory Answer */}
                <div
                  className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#C49A55] p-6 sm:p-8 shadow-2xl"
                  style={{
                    background: 'linear-gradient(155deg, #EFE4CE 0%, #E5D6BA 100%)',
                    color: '#1D1B18',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E5434]">
                      Answer
                    </span>
                    <button
                      type="button"
                      aria-label={currentCard.bookmarked ? 'Remove bookmark' : 'Bookmark card'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(currentCard.id);
                      }}
                      className="rounded-full p-2 text-[#7A5B32] hover:bg-[#987546]/15 cursor-pointer"
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={currentCard.bookmarked ? '#987546' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="my-auto py-4 text-center">
                    <p className="text-base font-medium leading-relaxed text-[#1B1916] sm:text-lg">
                      {currentCard.answer}
                    </p>
                    {currentCard.explanation && (
                      <p className="mt-3 text-xs italic text-[#5B4D3D]">
                        {currentCard.explanation}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(false);
                      }}
                      className="inline-flex items-center gap-2 rounded-full border border-[#987546] bg-transparent px-5 py-2 text-xs font-semibold text-[#3D2E1C] hover:bg-[#987546]/15 cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>Flip Back</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Study Action Controls */}
            <SanctuaryCard className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GoldButton
                    variant="outline"
                    size="sm"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </GoldButton>
                  <GoldButton
                    variant="outline"
                    size="sm"
                    onClick={handleNext}
                    disabled={currentIndex + 1 >= orderedDeck.length}
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </GoldButton>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRate('unknown')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#A65D58]/70 bg-[#A65D58]/22 px-4 py-2 text-xs font-medium text-[#F3EBDD] hover:bg-[#A65D58]/38 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5 text-[#D68B86]" />
                    <span>Unknown</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('known')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#788C72]/70 bg-[#788C72]/25 px-4 py-2 text-xs font-medium text-[#F3EBDD] hover:bg-[#788C72]/40 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5 text-[#9BB494]" />
                    <span>Known</span>
                  </button>
                </div>
              </div>
            </SanctuaryCard>
          </div>
        )
      )}
    </div>
  );
};
