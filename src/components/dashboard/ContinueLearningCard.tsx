import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Collection } from '../../types/flashmind';
import { CollectionIcon } from '../common/CollectionIcon';
import { GoldButton } from '../common/GoldButton';
import { ProgressBar } from '../common/ProgressBar';
import { SanctuaryCard } from '../common/SanctuaryCard';

interface ContinueCollectionItem {
  collection: Collection;
  total: number;
  percent: number;
}

interface ContinueLearningCardProps {
  items: ContinueCollectionItem[];
  onViewAll: () => void;
  onContinueCollection: (collectionId: string) => void;
}

export const ContinueLearningCard: React.FC<ContinueLearningCardProps> = ({
  items,
  onViewAll,
  onContinueCollection,
}) => (
  <SanctuaryCard cornerAccents className="flex flex-col justify-between p-5 min-h-[250px]">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
        Continue Learning
      </h2>
      <button
        type="button"
        onClick={onViewAll}
        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-cream)] hover:text-[#D8B779] cursor-pointer"
      >
        <span>View All</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#C49A55]" />
      </button>
    </div>

    <div className="flex flex-1 flex-col justify-center divide-y divide-[#987546]/20">
      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-[var(--text-muted)]">
          Create a collection in My Collections to start studying.
        </p>
      ) : (
        items.map(({ collection, total, percent }) => (
          <div
            key={collection.id}
            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 sm:flex-nowrap"
          >
            <div className="flex min-w-[160px] flex-1 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#987546]/50 bg-[#111318]/80 text-[#D8B779]">
                <CollectionIcon iconKey={collection.iconKey} className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--text-ivory)]">
                  {collection.title}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">{total} cards</p>
              </div>
            </div>

            <div className="flex w-full items-center gap-3 sm:w-auto sm:min-w-[195px]">
              <div className="flex flex-1 items-center gap-2">
                <ProgressBar percentage={percent} className="flex-1" />
                <span className="w-8 text-right text-[11px] font-medium text-[var(--text-cream)] tabular-nums">
                  {percent}%
                </span>
              </div>
              <GoldButton
                variant="solid"
                size="sm"
                onClick={() => onContinueCollection(collection.id)}
              >
                Continue
              </GoldButton>
            </div>
          </div>
        ))
      )}
    </div>
  </SanctuaryCard>
);
