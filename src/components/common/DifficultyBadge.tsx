import React from 'react';
import type { Difficulty } from '../../types/flashmind';

export const DifficultyBadge: React.FC<{ difficulty: Difficulty }> = ({ difficulty }) => {
  const styles: Record<Difficulty, string> = {
    easy: 'border-[#788C72]/55 bg-[#788C72]/16 text-[#9BB494]',
    medium: 'border-[#C49A55]/55 bg-[#C49A55]/15 text-[#D8B779]',
    hard: 'border-[#A65D58]/60 bg-[#A65D58]/18 text-[#D68B86]',
  };

  const labels: Record<Difficulty, string> = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${styles[difficulty]}`}
    >
      {labels[difficulty]}
    </span>
  );
};
