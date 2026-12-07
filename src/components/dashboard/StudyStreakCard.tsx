import React from 'react';
import { Flame } from 'lucide-react';
import { SanctuaryCard } from '../common/SanctuaryCard';
import { StreakOpenBookAccent } from '../common/SanctuaryArtwork';

interface StudyStreakCardProps {
  currentStreak: number;
  longestStreak: number;
}

export const StudyStreakCard: React.FC<StudyStreakCardProps> = ({
  currentStreak,
  longestStreak,
}) => (
  <SanctuaryCard
    variant="burgundy"
    cornerAccents
    className="flex flex-col items-center justify-between p-5 text-center min-h-[250px]"
  >
    <StreakOpenBookAccent />

    <div className="relative z-10 flex w-full items-center gap-2">
      <Flame className="h-4 w-4 text-[#D8B779]" />
      <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
        Study Streak
      </h2>
    </div>

    <div className="relative z-10 my-2 flex flex-col items-center">
      <div className="flex items-center gap-3">
        {/* Left Minimal Laurel Accent */}
        <svg viewBox="0 0 28 54" className="h-12 w-7 text-[#C49A55]/85" fill="none" aria-hidden="true">
          <path
            d="M22 48C10 38 8 22 16 6M14 40L8 36M12 31L6 26M12 22L7 17M14 14L10 9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        <div>
          <p className="font-cormorant text-5xl font-semibold leading-none text-[var(--text-ivory)] tabular-nums">
            {currentStreak}
          </p>
          <p className="font-cormorant mt-0.5 text-lg font-medium text-[var(--text-cream)]">
            {currentStreak === 1 ? 'Day' : 'Days'}
          </p>
        </div>

        {/* Right Minimal Laurel Accent */}
        <svg viewBox="0 0 28 54" className="h-12 w-7 scale-x-[-1] text-[#C49A55]/85" fill="none" aria-hidden="true">
          <path
            d="M22 48C10 38 8 22 16 6M14 40L8 36M12 31L6 26M12 22L7 17M14 14L10 9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <p className="mt-2 text-xs text-[var(--text-muted)]">
        Longest Streak: {longestStreak} Days
      </p>
    </div>

    <div className="relative z-10 h-6" />
  </SanctuaryCard>
);
