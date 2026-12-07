import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { CastleHeroBackdrop } from '../common/SanctuaryArtwork';
import type { Collection, Flashcard, NavRoute, NotificationItem, ThemeMode } from '../../types/flashmind';

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  userName: string;
  userRole: string;
  dueCount: number;
  collections: Collection[];
  flashcards: Flashcard[];
  onQuickStudyCollection: (collectionId: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  notifications,
  onMarkAllRead,
  userName,
  userRole,
  dueCount,
  collections,
  flashcards,
  onQuickStudyCollection,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[var(--bg-midnight)] text-[var(--text-ivory)]">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        userName={userName}
        userRole={userRole}
        dueCount={dueCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="relative flex min-w-0 flex-1 flex-col overflow-x-hidden">
        {activeRoute === 'dashboard' ? (
          <CastleHeroBackdrop isLight={theme === 'light'} />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse 70% 45% at 85% 0%, rgba(48, 38, 49, 0.35), transparent 60%), radial-gradient(ellipse 60% 45% at 15% 15%, rgba(23, 30, 43, 0.45), transparent 60%)'
                  : 'radial-gradient(ellipse 70% 45% at 85% 0%, rgba(158, 123, 62, 0.12), transparent 60%)',
            }}
          />
        )}

        <TopBar
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          theme={theme}
          onToggleTheme={onToggleTheme}
          notifications={notifications}
          onMarkAllRead={onMarkAllRead}
          userName={userName}
          collections={collections}
          flashcards={flashcards}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNavigate={onNavigate}
          onQuickStudyCollection={onQuickStudyCollection}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1320px] flex-1 px-4 pb-8 pt-1 sm:px-7">
          {children}
        </div>
      </main>
    </div>
  );
};
