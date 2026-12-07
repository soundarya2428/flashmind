import React, { useState } from 'react';
import { useFlashmind } from '../store/FlashmindContext';
import { getTopContinueCollections } from '../utils/analytics';
import { HeroBanner } from '../components/dashboard/HeroBanner';
import { KpiStatsRow } from '../components/dashboard/KpiStatsRow';
import { DailyStudyGoalCard } from '../components/dashboard/DailyStudyGoalCard';
import { ContinueLearningCard } from '../components/dashboard/ContinueLearningCard';
import { StudyStreakCard } from '../components/dashboard/StudyStreakCard';
import { RecentActivityCard } from '../components/dashboard/RecentActivityCard';
import { ReviewDueCard } from '../components/dashboard/ReviewDueCard';
import { YourProgressCard } from '../components/dashboard/YourProgressCard';
import { SetGoalModal } from '../components/modals/SetGoalModal';
import type { NavRoute } from '../types/flashmind';

interface DashboardPageProps {
  onNavigate: (route: NavRoute) => void;
  onStartStudyCollection: (collectionId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onStartStudyCollection,
}) => {
  const { state, metrics, setDailyGoal } = useFlashmind();
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  const topCollections = getTopContinueCollections(state.collections, state.flashcards, 3);
  const primaryCollectionId =
    topCollections[0]?.collection.id ?? state.collections[0]?.id ?? 'all';

  return (
    <div className="space-y-4">
      <HeroBanner onContinueLearning={() => onStartStudyCollection(primaryCollectionId)} />

      <KpiStatsRow metrics={metrics} onNavigate={onNavigate} />

      {/* Row 2: Daily Study Goal | Continue Learning | Study Streak */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <DailyStudyGoalCard
            cardsToday={metrics.cardsStudiedToday}
            dailyGoal={metrics.dailyGoal}
            percentage={metrics.dailyGoalPercent}
            remaining={metrics.dailyRemaining}
            onOpenSetGoal={() => setGoalModalOpen(true)}
          />
        </div>
        <div className="lg:col-span-5">
          <ContinueLearningCard
            items={topCollections}
            onViewAll={() => onNavigate('collections')}
            onContinueCollection={onStartStudyCollection}
          />
        </div>
        <div className="lg:col-span-3">
          <StudyStreakCard
            currentStreak={metrics.currentStreak}
            longestStreak={metrics.longestStreak}
          />
        </div>
      </section>

      {/* Row 3: Recent Activity | Review Due | Your Progress */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <RecentActivityCard
            activities={state.activities}
            onViewAll={() => onNavigate('progress')}
          />
        </div>
        <div className="lg:col-span-4">
          <ReviewDueCard
            dueCount={metrics.dueRevisionCount}
            onStartRevision={() => onNavigate('revision')}
          />
        </div>
        <div className="lg:col-span-4">
          <YourProgressCard weeklyProgress={metrics.weeklyProgress} />
        </div>
      </section>

      <SetGoalModal
        open={goalModalOpen}
        currentGoal={metrics.dailyGoal}
        onSave={setDailyGoal}
        onClose={() => setGoalModalOpen(false)}
      />
    </div>
  );
};
