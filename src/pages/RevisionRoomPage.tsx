import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RefreshCw, RotateCw } from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import { getRevisionQueue, type ReviewRating } from '../utils/spacedRepetition';
import { DifficultyBadge } from '../components/common/DifficultyBadge';
import { GoldButton } from '../components/common/GoldButton';
import { SanctuaryCard } from '../components/common/SanctuaryCard';

export const RevisionRoomPage: React.FC = () => {
  const { state, reviewFlashcard, recordStudySession } = useFlashmind();
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const dueQueue = useMemo(() => getRevisionQueue(state.flashcards), [state.flashcards]);
  const currentCard = dueQueue[0] ?? null;

  const getQueueReason = (card: NonNullable<typeof currentCard>) => {
    if (card.flaggedFromQuiz) return 'Incorrect Quiz Answer';
    if (card.lastOutcome === 'unknown') return 'Marked Unknown';
    if (card.difficulty === 'hard') return 'Hard Concept';
    return 'Scheduled Review';
  };

  const handleRating = (rating: ReviewRating) => {
    if (!currentCard) return;
    reviewFlashcard(currentCard.id, rating, 'revision');
    const nextCount = completedCount + 1;
    setCompletedCount(nextCount);
    setIsFlipped(false);

    if (dueQueue.length <= 1) {
      recordStudySession('revision', nextCount, nextCount, 0);
    }
  };

  return (
    <div className="space-y-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
            Revision Room
          </h1>
          <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
            Spaced-repetition queue uniting incorrect quiz answers, unknown cards, hard topics, and scheduled reviews.
          </p>
        </div>

        <div className="rounded-full border border-[#C49A55]/45 bg-[#38252B]/80 px-4 py-1.5 text-xs font-medium text-[#D8B779]">
          {dueQueue.length} {dueQueue.length === 1 ? 'card due' : 'cards due'}
        </div>
      </div>

      {!currentCard ? (
        <SanctuaryCard variant="burgundy" cornerAccents className="mx-auto max-w-xl p-8 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-[#9BB494]" />
          <h2 className="font-cinzel text-2xl font-semibold text-[var(--text-ivory)]">
            Revision Queue Complete
          </h2>
          <p className="font-cormorant mt-1 text-lg italic text-[var(--text-cream)]">
            All due concepts have been rescheduled into your spaced-repetition calendar.
          </p>
          {completedCount > 0 && (
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              You revised {completedCount} {completedCount === 1 ? 'card' : 'cards'} in this session.
            </p>
          )}
        </SanctuaryCard>
      ) : (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="perspective-1200">
            <motion.div
              className="relative min-h-[320px] w-full cursor-pointer preserve-3d"
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setIsFlipped((f) => !f)}
            >
              <div
                className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#987546] p-6 sm:p-8 shadow-2xl"
                style={{
                  background: 'linear-gradient(155deg, #F6EFE2 0%, #ECE0CA 100%)',
                  color: '#1D1B18',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-[#A65D58]/50 bg-[#A65D58]/15 px-3 py-0.5 text-[11px] font-semibold text-[#7A2F2B]">
                    {getQueueReason(currentCard)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#5C4527]">
                      {currentCard.subject}
                    </span>
                    <DifficultyBadge difficulty={currentCard.difficulty} />
                  </div>
                </div>

                <div className="my-auto py-4 text-center">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7B6242]">
                    Revision Prompt
                  </p>
                  <h2 className="font-cormorant text-2xl font-semibold text-[#1B1916] sm:text-3xl">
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
                    className="inline-flex items-center gap-2 rounded-full border border-[#987546] bg-[#19191E] px-5 py-2 text-xs font-medium text-[#F3EBDD] cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5 text-[#D8B779]" />
                    <span>Reveal Answer</span>
                  </button>
                </div>
              </div>

              <div
                className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#C49A55] p-6 sm:p-8 shadow-2xl"
                style={{
                  background: 'linear-gradient(155deg, #EFE4CE 0%, #E5D6BA 100%)',
                  color: '#1D1B18',
                }}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E5434]">
                  Answer
                </span>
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
                  <GoldButton
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                    }}
                    className="text-[#3D2E1C]!"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Flip Back</span>
                  </GoldButton>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Spaced Repetition Rating Bar */}
          <SanctuaryCard variant="burgundy" className="p-4">
            <p className="mb-3 text-center text-xs text-[var(--text-cream)]">
              Rate your recall to schedule the next spaced-repetition interval:
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleRating('unknown')}
                className="rounded-xl border border-[#A65D58]/70 bg-[#A65D58]/22 px-3 py-2.5 text-center hover:bg-[#A65D58]/35 cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#F3EBDD]">Unknown</p>
                <p className="text-[10px] text-[#D68B86]">10 min</p>
              </button>
              <button
                type="button"
                onClick={() => handleRating('hard')}
                className="rounded-xl border border-[#A65D58]/50 bg-[#38252B] px-3 py-2.5 text-center hover:border-[#C49A55] cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#F3EBDD]">Hard</p>
                <p className="text-[10px] text-[var(--text-muted)]">1 day</p>
              </button>
              <button
                type="button"
                onClick={() => handleRating('medium')}
                className="rounded-xl border border-[#C49A55]/55 bg-[#46352D]/65 px-3 py-2.5 text-center hover:border-[#D8B779] cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#F3EBDD]">Medium</p>
                <p className="text-[10px] text-[#D8B779]">3+ days</p>
              </button>
              <button
                type="button"
                onClick={() => handleRating('easy')}
                className="rounded-xl border border-[#788C72]/70 bg-[#788C72]/22 px-3 py-2.5 text-center hover:bg-[#788C72]/38 cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#F3EBDD]">Easy</p>
                <p className="text-[10px] text-[#9BB494]">7+ days</p>
              </button>
            </div>
          </SanctuaryCard>
        </div>
      )}
    </div>
  );
};
