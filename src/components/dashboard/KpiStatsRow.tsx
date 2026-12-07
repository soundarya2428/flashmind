import React from 'react';
import { BookOpen, CheckCircle2, Layers, Target } from 'lucide-react';
import { SanctuaryCard } from '../common/SanctuaryCard';
import type { DashboardMetrics } from '../../utils/analytics';
import type { NavRoute } from '../../types/flashmind';

interface KpiStatsRowProps {
  metrics: DashboardMetrics;
  onNavigate: (route: NavRoute) => void;
}

export const KpiStatsRow: React.FC<KpiStatsRowProps> = ({ metrics, onNavigate }) => {
  const cards: Array<{
    label: string;
    value: string | number;
    trend: string;
    icon: React.FC<{ className?: string }>;
    route: NavRoute;
  }> = [
    {
      label: 'Total Flashcards',
      value: metrics.totalFlashcards,
      trend: '↑ 12%',
      icon: BookOpen,
      route: 'flashcards',
    },
    {
      label: 'Total Collections',
      value: metrics.totalCollections,
      trend: '↑ 1%',
      icon: Layers,
      route: 'collections',
    },
    {
      label: 'Cards Studied',
      value: metrics.cardsStudied,
      trend: '↑ 20%',
      icon: CheckCircle2,
      route: 'progress',
    },
    {
      label: 'Quiz Accuracy',
      value: `${metrics.quizAccuracy}%`,
      trend: '↑ 5%',
      icon: Target,
      route: 'quiz',
    },
  ];

  return (
    <section aria-label="Study Statistics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, trend, icon: Icon, route }) => (
        <SanctuaryCard
          key={label}
          onClick={() => onNavigate(route)}
          className="px-4 py-3.5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#987546]/30 bg-[#111318]/45">
                <Icon className="h-5 w-5 text-[#C49A55]" />
              </div>
              <div>
                <p className="font-cormorant text-[1.9rem] font-semibold leading-none text-[var(--text-ivory)] tabular-nums">
                  {value}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{label}</p>
              </div>
            </div>
            <span className="self-end text-[11px] font-medium text-[var(--status-sage)]">
              {trend}
            </span>
          </div>
        </SanctuaryCard>
      ))}
    </section>
  );
};
