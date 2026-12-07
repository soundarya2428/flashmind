import React from 'react';
import { CalendarCheck, Pencil } from 'lucide-react';
import { CircularProgress } from '../common/CircularProgress';
import { SanctuaryCard } from '../common/SanctuaryCard';
import { GoalCastleSilhouette } from '../common/SanctuaryArtwork';

interface DailyStudyGoalCardProps {
  cardsToday: number;
  dailyGoal: number;
  percentage: number;
  remaining: number;
  onOpenSetGoal: () => void;
}

export const DailyStudyGoalCard: React.FC<DailyStudyGoalCardProps> = ({
  cardsToday,
  dailyGoal,
  percentage,
  remaining,
  onOpenSetGoal,
}) => (
  <SanctuaryCard variant="brown" cornerAccents className="flex flex-col justify-between p-5 min-h-[250px]">
    <GoalCastleSilhouette />

    <div className="relative z-10 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <CalendarCheck className="h-4 w-4 text-[#C49A55]" />
        <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
          Daily Study Goal
        </h2>
      </div>
      <button
        type="button"
        onClick={onOpenSetGoal}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-cream)] hover:text-[#D8B779] cursor-pointer"
      >
        <span>Set Goal</span>
        <Pencil className="h-3 w-3 text-[#C49A55]" />
      </button>
    </div>

    <div className="relative z-10 my-4 flex items-center justify-center gap-6">
      <CircularProgress percentage={percentage} size={112} strokeWidth={9} />
      <div>
        <p className="font-cormorant text-2xl font-semibold text-[var(--text-ivory)] tabular-nums">
          {cardsToday} / {dailyGoal}
        </p>
        <p className="text-xs text-[var(--text-muted)]">Cards Today</p>
        <p className="mt-2.5 text-xs font-medium text-[var(--text-cream)]">
          {remaining === 0 ? 'Goal Complete' : `${remaining} Remaining`}
        </p>
      </div>
    </div>

    <p className="font-cormorant relative z-10 text-center text-sm italic text-[var(--text-cream)]/90">
      {remaining === 0 ? 'Daily sanctuary goal achieved.' : "You're doing great!"}
    </p>
  </SanctuaryCard>
);
