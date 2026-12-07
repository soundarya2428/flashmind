import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { GoldButton } from '../common/GoldButton';
import { SanctuaryCard } from '../common/SanctuaryCard';
import { ReviewQuillAccent } from '../common/SanctuaryArtwork';

interface ReviewDueCardProps {
  dueCount: number;
  onStartRevision: () => void;
}

export const ReviewDueCard: React.FC<ReviewDueCardProps> = ({ dueCount, onStartRevision }) => (
  <SanctuaryCard
    variant="burgundy"
    cornerAccents
    className="flex flex-col justify-between p-5 min-h-[200px]"
  >
    <div className="flex items-center gap-2">
      <Clock className="h-4 w-4 text-[#C49A55]" />
      <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
        Review Due
      </h2>
    </div>

    <div className="mt-2 flex items-end justify-between gap-3">
      <div className="pb-1">
        <p className="font-cormorant text-xl font-medium text-[var(--text-ivory)]">
          {dueCount === 0 ? (
            'All cards reviewed'
          ) : (
            <>
              <span className="text-2xl font-semibold tabular-nums">{dueCount}</span>{' '}
              {dueCount === 1 ? 'card needs revision' : 'cards need revision'}
            </>
          )}
        </p>
        <div className="mt-4">
          <GoldButton variant="solid" size="md" onClick={onStartRevision}>
            <span>{dueCount === 0 ? 'Open Revision Room' : 'Start Revision'}</span>
            <ArrowRight className="h-4 w-4" />
          </GoldButton>
        </div>
      </div>

      <ReviewQuillAccent />
    </div>
  </SanctuaryCard>
);
