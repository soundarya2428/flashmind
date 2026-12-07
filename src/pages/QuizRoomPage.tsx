import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useFlashmind } from '../store/FlashmindContext';
import type { Difficulty, Flashcard, QuizAttempt, QuizQuestionResult } from '../types/flashmind';
import { DifficultyBadge } from '../components/common/DifficultyBadge';
import { GoldButton } from '../components/common/GoldButton';
import { ProgressBar } from '../components/common/ProgressBar';
import { SanctuaryCard } from '../components/common/SanctuaryCard';

interface QuizRoomPageProps {
  initialCollectionId?: string;
  onReturnToDashboard: () => void;
}

interface ActiveQuestion {
  card: Flashcard;
  options: string[];
}

function buildMcqOptions(card: Flashcard, pool: Flashcard[]): string[] {
  const distractors = pool
    .filter((c) => c.id !== card.id && c.answer !== card.answer)
    .sort((a, b) => (a.subject === card.subject ? -1 : 1) - (b.subject === card.subject ? -1 : 1))
    .slice(0, 12);

  // Pick 3 unique distractor answers
  const shuffled = [...distractors].sort(() => Math.random() - 0.5).slice(0, 3);
  const options = [card.answer, ...shuffled.map((d) => d.answer)];

  // Ensure always 4 options even for tiny custom pools
  let fillerIdx = 1;
  while (options.length < 4) {
    options.push(`Alternative concept variant ${fillerIdx++}`);
  }

  return options.sort(() => Math.random() - 0.5);
}

export const QuizRoomPage: React.FC<QuizRoomPageProps> = ({
  initialCollectionId = 'all',
  onReturnToDashboard,
}) => {
  const { state, recordQuizAttempt } = useFlashmind();

  // Config phase
  const [collectionId, setCollectionId] = useState(initialCollectionId);
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<'all' | Difficulty>('all');
  const [mode, setMode] = useState<'mcq' | 'qa'>('mcq');

  // Active quiz phase
  const [stage, setStage] = useState<'config' | 'active' | 'results'>('config');
  const [questions, setQuestions] = useState<ActiveQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [qaJudgments, setQaJudgments] = useState<Record<string, boolean>>({});
  const [qaRevealed, setQaRevealed] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completedAttempt, setCompletedAttempt] = useState<QuizAttempt | null>(null);
  const [reviewMissedOnly, setReviewMissedOnly] = useState(false);

  useEffect(() => {
    setCollectionId(initialCollectionId);
  }, [initialCollectionId]);

  useEffect(() => {
    if (stage !== 'active') return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  const matchingPool = useMemo(() => {
    return state.flashcards.filter((c) => {
      if (collectionId !== 'all' && c.collectionId !== collectionId) return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      return true;
    });
  }, [state.flashcards, collectionId, difficulty]);

  const startQuiz = () => {
    if (matchingPool.length === 0) return;
    const shuffled = [...matchingPool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    const prepared: ActiveQuestion[] = selected.map((card) => ({
      card,
      options: mode === 'mcq' ? buildMcqOptions(card, state.flashcards) : [],
    }));
    setQuestions(prepared);
    setCurrentIdx(0);
    setAnswers({});
    setQaJudgments({});
    setQaRevealed({});
    setElapsedSeconds(0);
    setCompletedAttempt(null);
    setReviewMissedOnly(false);
    setStage('active');
  };

  const finishQuiz = () => {
    const results: QuizQuestionResult[] = questions.map(({ card }) => {
      const userAnswer = answers[card.id] ?? '';
      let isCorrect = false;
      if (mode === 'mcq') {
        isCorrect = userAnswer === card.answer;
      } else {
        isCorrect =
          qaJudgments[card.id] ??
          (userAnswer.trim().length > 0 &&
            card.answer.toLowerCase().includes(userAnswer.trim().toLowerCase()));
      }
      return {
        cardId: card.id,
        question: card.question,
        correctAnswer: card.answer,
        userAnswer: userAnswer || '(No answer provided)',
        isCorrect,
        explanation: card.explanation,
      };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy =
      results.length === 0 ? 0 : Math.round((correctCount / results.length) * 100);
    const colTitle =
      collectionId === 'all'
        ? 'All Collections'
        : state.collections.find((c) => c.id === collectionId)?.title ?? 'Custom Deck';

    const saved = recordQuizAttempt({
      collectionId,
      collectionTitle: colTitle,
      mode,
      totalQuestions: results.length,
      correctCount,
      accuracy,
      durationSeconds: elapsedSeconds,
      results,
    });

    setCompletedAttempt(saved);
    setStage('results');
  };

  const currentQuestion = questions[currentIdx];

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5 py-3">
      <div>
        <h1 className="font-cinzel text-2xl font-semibold tracking-wide text-[var(--text-ivory)] sm:text-3xl">
          Quiz Room
        </h1>
        <p className="font-cormorant mt-0.5 text-base italic text-[var(--text-muted)]">
          Test comprehension under Multiple Choice or Written Recall. Missed cards queue automatically for revision.
        </p>
      </div>

      {/* CONFIG STAGE */}
      {stage === 'config' && (
        <SanctuaryCard cornerAccents className="mx-auto max-w-2xl p-6">
          <div className="mb-5 flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <HelpCircle className="h-5 w-5 text-[#C49A55]" />
            <h2 className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)]">
              Configure Your Assessment
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Collection
              </label>
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
              >
                <option value="all" className="bg-[#19191E]">All Collections</option>
                {state.collections.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#19191E]">
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'all' | Difficulty)}
                className="w-full rounded-lg border border-[#987546]/45 bg-[var(--surface-input)] px-3 py-2 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
              >
                <option value="all" className="bg-[#19191E]">All Difficulties</option>
                <option value="easy" className="bg-[#19191E]">Easy</option>
                <option value="medium" className="bg-[#19191E]">Medium</option>
                <option value="hard" className="bg-[#19191E]">Hard</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Question Count
              </label>
              <div className="flex gap-2">
                {[5, 10, 15, 20].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`flex-1 rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                      questionCount === cnt
                        ? 'border-[#C49A55] bg-[#C49A55]/20 text-[#D8B779]'
                        : 'border-[#987546]/35 text-[var(--text-muted)] hover:border-[#C49A55]/60'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-cream)]">
                Question Type
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('mcq')}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                    mode === 'mcq'
                      ? 'border-[#C49A55] bg-[#C49A55]/20 text-[#D8B779]'
                      : 'border-[#987546]/35 text-[var(--text-muted)] hover:border-[#C49A55]/60'
                  }`}
                >
                  Multiple Choice
                </button>
                <button
                  type="button"
                  onClick={() => setMode('qa')}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                    mode === 'qa'
                      ? 'border-[#C49A55] bg-[#C49A55]/20 text-[#D8B779]'
                      : 'border-[#987546]/35 text-[var(--text-muted)] hover:border-[#C49A55]/60'
                  }`}
                >
                  Question & Answer
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <span className="text-xs text-[var(--text-muted)]">
              {matchingPool.length} matching cards available
            </span>
            <GoldButton variant="solid" disabled={matchingPool.length === 0} onClick={startQuiz}>
              Start Quiz
            </GoldButton>
          </div>
        </SanctuaryCard>
      )}

      {/* ACTIVE QUIZ STAGE */}
      {stage === 'active' && currentQuestion && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-cream)]">
            <span>
              Question <strong className="text-[#D8B779]">{currentIdx + 1}</strong> of{' '}
              {questions.length}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#C49A55]" />
              {formatDuration(elapsedSeconds)}
            </span>
          </div>
          <ProgressBar percentage={Math.round(((currentIdx + 1) / questions.length) * 100)} />

          <SanctuaryCard cornerAccents className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-[#C49A55]">
                {currentQuestion.card.subject} · {currentQuestion.card.topic}
              </span>
              <DifficultyBadge difficulty={currentQuestion.card.difficulty} />
            </div>

            <h2 className="font-cormorant text-2xl font-semibold leading-snug text-[var(--text-ivory)]">
              {currentQuestion.card.question}
            </h2>

            {mode === 'mcq' ? (
              <div className="mt-5 space-y-2.5">
                {currentQuestion.options.map((option, i) => {
                  const selected = answers[currentQuestion.card.id];
                  const hasAnswered = Boolean(selected);
                  const isCorrectOpt = option === currentQuestion.card.answer;
                  const isPicked = selected === option;

                  let borderStyle = 'border-[#987546]/40 hover:border-[#C49A55]';
                  if (hasAnswered) {
                    if (isCorrectOpt) {
                      borderStyle = 'border-[#788C72] bg-[#788C72]/18';
                    } else if (isPicked) {
                      borderStyle = 'border-[#A65D58] bg-[#A65D58]/20';
                    }
                  }

                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.card.id]: option,
                        }))
                      }
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-xs sm:text-sm text-[var(--text-ivory)] transition-colors cursor-pointer ${borderStyle}`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#C49A55]/55 text-[11px] font-semibold text-[#D8B779]">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 leading-relaxed">{option}</span>
                    </button>
                  );
                })}

                {answers[currentQuestion.card.id] && (
                  <div className="mt-3 rounded-lg border border-[#987546]/35 bg-black/25 p-3 text-xs">
                    {answers[currentQuestion.card.id] === currentQuestion.card.answer ? (
                      <p className="flex items-center gap-1.5 font-semibold text-[#9BB494]">
                        <CheckCircle2 className="h-4 w-4" /> Correct!
                      </p>
                    ) : (
                      <p className="flex items-center gap-1.5 font-semibold text-[#D68B86]">
                        <XCircle className="h-4 w-4" /> Incorrect — Correct answer highlighted above.
                      </p>
                    )}
                    {state.preferences.showExplanations && currentQuestion.card.explanation && (
                      <p className="mt-1 text-[var(--text-muted)]">
                        {currentQuestion.card.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <textarea
                  rows={3}
                  value={answers[currentQuestion.card.id] ?? ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.card.id]: e.target.value,
                    }))
                  }
                  placeholder="Write your answer from recall..."
                  className="w-full rounded-xl border border-[#987546]/45 bg-[var(--surface-input)] p-3 text-sm text-[var(--text-ivory)] focus:border-[#C49A55] focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <GoldButton
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setQaRevealed((prev) => ({
                        ...prev,
                        [currentQuestion.card.id]: true,
                      }))
                    }
                  >
                    Compare with Model Answer
                  </GoldButton>

                  {qaRevealed[currentQuestion.card.id] && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setQaJudgments((p) => ({ ...p, [currentQuestion.card.id]: false }))
                        }
                        className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
                          qaJudgments[currentQuestion.card.id] === false
                            ? 'border-[#A65D58] bg-[#A65D58]/30 text-[#F3EBDD]'
                            : 'border-[#A65D58]/40 text-[#D68B86]'
                        }`}
                      >
                        Mark Incorrect
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setQaJudgments((p) => ({ ...p, [currentQuestion.card.id]: true }))
                        }
                        className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
                          qaJudgments[currentQuestion.card.id] === true
                            ? 'border-[#788C72] bg-[#788C72]/30 text-[#F3EBDD]'
                            : 'border-[#788C72]/40 text-[#9BB494]'
                        }`}
                      >
                        Mark Correct
                      </button>
                    </div>
                  )}
                </div>

                {qaRevealed[currentQuestion.card.id] && (
                  <div className="rounded-lg border border-[#987546]/40 bg-black/25 p-3 text-xs text-[var(--text-cream)]">
                    <p className="font-semibold text-[#D8B779]">Model Answer:</p>
                    <p className="mt-1 leading-relaxed">{currentQuestion.card.answer}</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
              <GoldButton
                variant="outline"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </GoldButton>

              {currentIdx + 1 < questions.length ? (
                <GoldButton
                  variant="solid"
                  size="sm"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </GoldButton>
              ) : (
                <GoldButton variant="solid" size="sm" onClick={finishQuiz}>
                  Submit Quiz
                </GoldButton>
              )}
            </div>
          </SanctuaryCard>
        </div>
      )}

      {/* RESULTS STAGE */}
      {stage === 'results' && completedAttempt && (
        <div className="mx-auto max-w-3xl space-y-5">
          <SanctuaryCard variant="brown" cornerAccents className="p-6 text-center">
            <h2 className="font-cinzel text-2xl font-semibold text-[var(--text-ivory)]">
              Quiz Results — {completedAttempt.collectionTitle}
            </h2>
            <p className="font-cormorant mt-1 text-lg italic text-[var(--text-cream)]">
              {completedAttempt.accuracy >= 80
                ? 'Masterful command of the material.'
                : 'Missed concepts have been added to your Revision Room.'}
            </p>

            <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-lg border border-[#987546]/35 bg-black/25 p-3">
                <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)]">
                  {completedAttempt.totalQuestions}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Total</p>
              </div>
              <div className="rounded-lg border border-[#788C72]/45 bg-[#788C72]/15 p-3">
                <p className="font-cormorant text-2xl font-semibold text-[#9BB494]">
                  {completedAttempt.correctCount}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Correct</p>
              </div>
              <div className="rounded-lg border border-[#A65D58]/45 bg-[#A65D58]/15 p-3">
                <p className="font-cormorant text-2xl font-semibold text-[#D68B86]">
                  {completedAttempt.totalQuestions - completedAttempt.correctCount}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Incorrect</p>
              </div>
              <div className="rounded-lg border border-[#C49A55]/45 bg-[#C49A55]/15 p-3">
                <p className="font-cormorant text-2xl font-semibold text-[#D8B779]">
                  {completedAttempt.accuracy}%
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Accuracy</p>
              </div>
              <div className="col-span-2 rounded-lg border border-[#987546]/35 bg-black/25 p-3 sm:col-span-1">
                <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)]">
                  {formatDuration(completedAttempt.durationSeconds)}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Time</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <GoldButton variant="solid" onClick={startQuiz}>
                <RotateCcw className="h-4 w-4" />
                <span>Retry Quiz</span>
              </GoldButton>
              {completedAttempt.correctCount < completedAttempt.totalQuestions && (
                <GoldButton
                  variant="outline"
                  onClick={() => setReviewMissedOnly((r) => !r)}
                >
                  {reviewMissedOnly ? 'Show All Answers' : 'Review Incorrect Answers'}
                </GoldButton>
              )}
              <GoldButton variant="ghost" onClick={onReturnToDashboard}>
                Return to Dashboard
              </GoldButton>
            </div>
          </SanctuaryCard>

          <div className="space-y-3">
            {completedAttempt.results
              .filter((r) => !reviewMissedOnly || !r.isCorrect)
              .map((res, idx) => (
                <SanctuaryCard key={idx} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-medium text-[var(--text-ivory)]">
                      {res.question}
                    </h3>
                    {res.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#9BB494]" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-[#D68B86]" />
                    )}
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Your answer: <span className="text-[var(--text-cream)]">{res.userAnswer}</span>
                  </p>
                  {!res.isCorrect && (
                    <p className="mt-1 text-xs text-[#9BB494]">
                      Correct answer: {res.correctAnswer}
                    </p>
                  )}
                  {res.explanation && (
                    <p className="mt-1 text-[11px] italic text-[var(--text-muted)]">
                      {res.explanation}
                    </p>
                  )}
                </SanctuaryCard>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
