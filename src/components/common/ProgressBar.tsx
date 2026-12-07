import React from 'react';

interface ProgressBarProps {
  percentage: number;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ percentage, className = '' }) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-black/40 border border-[#987546]/25 ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${clamped}%`,
          background: 'linear-gradient(90deg, #987546 0%, #C49A55 60%, #D8B779 100%)',
        }}
      />
    </div>
  );
};
