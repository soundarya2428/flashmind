import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Bell, BookOpen, FolderOpen, Menu, Moon, Search, Sun } from 'lucide-react';
import type { Collection, Flashcard, NavRoute, NotificationItem, ThemeMode } from '../../types/flashmind';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  userName: string;
  collections: Collection[];
  flashcards: Flashcard[];
  onOpenMobileMenu: () => void;
  onNavigate: (route: NavRoute) => void;
  onQuickStudyCollection: (collectionId: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  notifications,
  onMarkAllRead,
  userName,
  collections,
  flashcards,
  onOpenMobileMenu,
  onNavigate,
  onQuickStudyCollection,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { collections: [], cards: [] };
    return {
      collections: collections
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q)
        )
        .slice(0, 3),
      cards: flashcards
        .filter(
          (f) =>
            f.question.toLowerCase().includes(q) ||
            f.answer.toLowerCase().includes(q) ||
            f.topic.toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [searchQuery, collections, flashcards]);

  const initials =
    userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'S';

  return (
    <header className="relative z-30 flex items-center justify-between gap-3 px-4 pt-4 pb-2 sm:px-7">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#987546]/45 bg-[var(--surface-input)] text-[#D8B779] hover:border-[#C49A55] lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Global Search Bar */}
        <div ref={searchRef} className="relative w-full max-w-md">
          <div className="flex items-center gap-2.5 rounded-full border border-[#987546]/45 bg-[var(--surface-input)] px-4 py-2 backdrop-blur-md transition-colors focus-within:border-[#C49A55]">
            <Search className="h-4 w-4 shrink-0 text-[#C49A55]" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search flashcards..."
              aria-label="Search flashcards"
              className="w-full bg-transparent text-xs sm:text-sm text-[var(--text-ivory)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 z-50 mt-2 w-full rounded-xl border border-[#C49A55]/45 bg-[var(--surface-card-solid)] p-2 shadow-2xl">
              {searchResults.collections.length === 0 && searchResults.cards.length === 0 ? (
                <p className="px-3 py-3 text-xs text-[var(--text-muted)]">
                  No flashcards or collections match "{searchQuery}".
                </p>
              ) : (
                <div className="space-y-2">
                  {searchResults.collections.length > 0 && (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C49A55]">
                        Collections
                      </p>
                      {searchResults.collections.map((col) => (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => {
                            onQuickStudyCollection(col.id);
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-ivory)] hover:bg-[#987546]/15 cursor-pointer"
                        >
                          <FolderOpen className="h-3.5 w-3.5 text-[#C49A55]" />
                          <span className="font-medium">{col.title}</span>
                          <span className="ml-auto text-[11px] text-[var(--text-muted)]">
                            Study
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.cards.length > 0 && (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C49A55]">
                        Flashcards
                      </p>
                      {searchResults.cards.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            onNavigate('flashcards');
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text-ivory)] hover:bg-[#987546]/15 cursor-pointer"
                        >
                          <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C49A55]" />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{card.question}</p>
                            <p className="truncate text-[11px] text-[var(--text-muted)]">
                              {card.subject} · {card.topic}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Utility Controls */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to Light Parchment Theme' : 'Switch to Dark Academia Theme'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#987546]/45 bg-[var(--surface-input)] text-[#D8B779] transition-colors hover:border-[#C49A55] cursor-pointer"
        >
          {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Open notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#987546]/45 bg-[var(--surface-input)] text-[#D8B779] transition-colors hover:border-[#C49A55] cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#A65D58] ring-2 ring-[var(--bg-midnight)]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-72 sm:w-80 rounded-xl border border-[#C49A55]/45 bg-[var(--surface-card-solid)] p-3 shadow-2xl">
              <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                <span className="font-cormorant text-lg font-semibold text-[var(--text-ivory)]">
                  Sanctuary Alerts
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] font-medium text-[#C49A55] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                    All caught up in your sanctuary.
                  </p>
                ) : (
                  notifications.slice(0, 6).map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-lg border p-2.5 text-xs ${
                        n.read
                          ? 'border-transparent bg-black/15 text-[var(--text-muted)]'
                          : 'border-[#987546]/35 bg-[#38252B]/35 text-[var(--text-ivory)]'
                      }`}
                    >
                      <p className="font-medium text-[#D8B779]">{n.title}</p>
                      <p className="mt-0.5 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          aria-label="Open profile settings"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C49A55]/65 bg-gradient-to-br from-[#38252B] to-[#171E2B] text-xs font-semibold text-[#F3EBDD] hover:border-[#D8B779] cursor-pointer"
        >
          {initials}
        </button>
      </div>
    </header>
  );
};
