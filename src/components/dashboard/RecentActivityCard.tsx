import React from 'react';
import { ArrowRight, BookOpen, CalendarClock, PlusCircle, RefreshCw, Target, Trophy } from 'lucide-react';
import type { ActivityItem } from '../../types/flashmind';
import { formatRelativeTime } from '../../utils/date';
import { SanctuaryCard } from '../common/SanctuaryCard';

interface RecentActivityCardProps {
  activities: ActivityItem[];
  onViewAll: () => void;
}

const ActivityIcon: React.FC<{ type: ActivityItem['type'] }> = ({ type }) => {
  switch (type) {
    case 'quiz':
      return <Trophy className="h-4 w-4 text-[#C49A55]" />;
    case 'study':
      return <BookOpen className="h-4 w-4 text-[#C49A55]" />;
    case 'revision':
      return <RefreshCw className="h-4 w-4 text-[#C49A55]" />;
    case 'goal':
      return <Target className="h-4 w-4 text-[#C49A55]" />;
    case 'create':
    default:
      return <PlusCircle className="h-4 w-4 text-[#C49A55]" />;
  }
};

export const RecentActivityCard: React.FC<RecentActivityCardProps> = ({
  activities,
  onViewAll,
}) => (
  <SanctuaryCard className="flex flex-col justify-between p-5 min-h-[200px]">
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-[#C49A55]" />
        <h2 className="font-cormorant text-xl font-semibold text-[var(--text-ivory)]">
          Recent Activity
        </h2>
      </div>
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
      {activities.slice(0, 3).map((act) => (
        <div key={act.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <ActivityIcon type={act.type} />
            <span className="truncate text-xs sm:text-[13px] text-[var(--text-cream)]">
              {act.description}
            </span>
          </div>
          <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
            {formatRelativeTime(act.timestamp)}
          </span>
        </div>
      ))}
    </div>
  </SanctuaryCard>
);
