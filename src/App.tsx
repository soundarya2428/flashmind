import React, { useState } from 'react';
import { FlashmindProvider, useFlashmind } from './store/FlashmindContext';
import type { NavRoute } from './types/flashmind';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { StudyRoomPage } from './pages/StudyRoomPage';
import { QuizRoomPage } from './pages/QuizRoomPage';
import { RevisionRoomPage } from './pages/RevisionRoomPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';

const FlashmindWorkspace: React.FC = () => {
  const {
    state,
    metrics,
    toastMessage,
    clearToast,
    toggleTheme,
    markAllNotificationsRead,
  } = useFlashmind();

  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [studyCollectionId, setStudyCollectionId] = useState('all');
  const [quizCollectionId, setQuizCollectionId] = useState('all');
  const [cardsCollectionFilter, setCardsCollectionFilter] = useState('all');

  const launchStudy = (collectionId: string) => {
    setStudyCollectionId(collectionId);
    setActiveRoute('study');
  };

  const launchQuiz = (collectionId: string) => {
    setQuizCollectionId(collectionId);
    setActiveRoute('quiz');
  };

  const openCollectionCards = (collectionId: string) => {
    setCardsCollectionFilter(collectionId);
    setActiveRoute('flashcards');
  };

  return (
    <>
      <AppShell
        activeRoute={activeRoute}
        onNavigate={(route) => {
          if (route === 'flashcards') setCardsCollectionFilter('all');
          setActiveRoute(route);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={state.preferences.theme}
        onToggleTheme={toggleTheme}
        notifications={state.notifications}
        onMarkAllRead={markAllNotificationsRead}
        userName={state.preferences.name}
        userRole={state.preferences.role}
        dueCount={metrics.dueRevisionCount}
        collections={state.collections}
        flashcards={state.flashcards}
        onQuickStudyCollection={launchStudy}
      >
        {activeRoute === 'dashboard' && (
          <DashboardPage onNavigate={setActiveRoute} onStartStudyCollection={launchStudy} />
        )}
        {activeRoute === 'collections' && (
          <CollectionsPage
            onStudyCollection={launchStudy}
            onQuizCollection={launchQuiz}
            onViewCollectionCards={openCollectionCards}
          />
        )}
        {activeRoute === 'flashcards' && (
          <FlashcardsPage initialCollectionFilter={cardsCollectionFilter} />
        )}
        {activeRoute === 'study' && (
          <StudyRoomPage initialCollectionId={studyCollectionId} />
        )}
        {activeRoute === 'quiz' && (
          <QuizRoomPage
            initialCollectionId={quizCollectionId}
            onReturnToDashboard={() => setActiveRoute('dashboard')}
          />
        )}
        {activeRoute === 'revision' && <RevisionRoomPage />}
        {activeRoute === 'bookmarks' && (
          <BookmarksPage onStudyBookmarked={() => launchStudy('bookmarks')} />
        )}
        {activeRoute === 'progress' && <ProgressPage />}
        {activeRoute === 'settings' && <SettingsPage />}
      </AppShell>

      {toastMessage && (
        <div
          role="status"
          onClick={clearToast}
          className="fixed right-5 bottom-5 z-50 cursor-pointer rounded-xl border border-[#C49A55]/65 bg-[#19191E]/95 px-4 py-2.5 text-xs font-medium text-[#F3EBDD] shadow-2xl backdrop-blur-md"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <FlashmindProvider>
      <FlashmindWorkspace />
    </FlashmindProvider>
  );
}
