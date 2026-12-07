import React from 'react';
import {
  BarChart3,
  Bookmark,
  ChevronRight,
  FolderOpen,
  HelpCircle,
  Home,
  Layers,
  MonitorPlay,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import type { NavRoute } from '../../types/flashmind';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  userName: string;
  userRole: string;
  dueCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavRoute; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'collections', label: 'My Collections', icon: FolderOpen },
  { id: 'flashcards', label: 'My Flashcards', icon: Layers },
  { id: 'study', label: 'Study Room', icon: MonitorPlay },
  { id: 'quiz', label: 'Quiz Room', icon: HelpCircle },
  { id: 'revision', label: 'Revision Room', icon: RefreshCw },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'progress', label: 'My Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  userName,
  userRole,
  dueCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (route: NavRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'S';

  const sidebarBody = (
    <aside
      className="relative flex h-full w-[220px] flex-col justify-between overflow-hidden border-r border-[#987546]/35 bg-[var(--surface-sidebar)] px-3.5 py-5 select-none"
      aria-label="Primary Navigation"
    >
      {/* Subtle dark stone/wood depth & bottom castle silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          background:
            'radial-gradient(circle at 50% 0%, rgba(196, 154, 85, 0.08), transparent 45%), linear-gradient(180deg, rgba(25,25,30,0.3) 0%, rgba(17,19,24,0.95) 100%)',
        }}
      />
      <svg
        viewBox="0 0 220 120"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-14 h-28 w-full opacity-20"
      >
        <path
          d="M0 120 L0 86 L24 86 L24 66 L34 46 L44 66 L44 82 L68 82 L68 54 L78 32 L88 54 L88 78 L122 78 L122 50 L132 24 L142 50 L142 74 L172 74 L172 58 L182 38 L192 58 L192 84 L220 84 L220 120 Z"
          fill="#07080B"
        />
      </svg>

      {/* Top Brand Header + Navigation */}
      <div className="relative z-10 flex flex-col">
        <div className="flex items-center justify-between lg:justify-center">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex flex-col items-center text-center cursor-pointer group mx-auto"
          >
            {/* Minimal Open Book Emblem */}
            <svg
              viewBox="0 0 48 34"
              className="mb-1.5 h-8 w-11 text-[#D8B779] transition-transform duration-200 group-hover:scale-105"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M24 9V3M17 11L13 6M31 11L35 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M6 12C11.5 10.5 18 11.5 24 15.5C30 11.5 36.5 10.5 42 12V28.5C36.5 27 30 27.8 24 31C18 27.8 11.5 27 6 28.5V12Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M24 15.5V31" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span className="font-cinzel text-xl font-semibold tracking-[0.14em] text-[#F3EBDD]">
              FLASHMIND
            </span>
            <span className="font-cormorant mt-0.5 text-[11px] italic leading-tight text-[#A9A29A]">
              Unlock Your Knowledge.
              <br />
              One Card at a Time.
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-[#A9A29A] hover:text-[#F3EBDD] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Ornamental Divider */}
        <div className="my-4 flex items-center gap-2 px-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#987546]/65 to-[#C49A55]/75" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#C49A55]" />
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#987546]/65 to-[#C49A55]/75" />
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeRoute === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'border border-[#C49A55]/65 bg-gradient-to-r from-[#987546]/32 via-[#987546]/18 to-transparent text-[var(--text-ivory)] shadow-[inset_0_1px_0_rgba(216,183,121,0.18)]'
                    : 'border border-transparent text-[var(--text-cream)] hover:border-[#987546]/30 hover:bg-[#987546]/10 hover:text-[var(--text-ivory)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive
                        ? 'text-[#D8B779]'
                        : 'text-[#C49A55]/80 group-hover:text-[#D8B779]'
                    }`}
                  />
                  <span>{label}</span>
                </span>
                {id === 'revision' && dueCount > 0 && (
                  <span className="rounded-full border border-[#C49A55]/50 bg-[#38252B] px-1.5 py-0.5 text-[10px] font-semibold text-[#D8B779]">
                    {dueCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile Pill */}
      <div className="relative z-10 mt-4 pt-3">
        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className="flex w-full items-center justify-between rounded-xl border border-[#987546]/45 bg-[#19191E]/80 px-2.5 py-2 text-left transition-colors hover:border-[#C49A55]/70 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C49A55]/65 bg-gradient-to-br from-[#38252B] to-[#171E2B] text-xs font-semibold text-[#F3EBDD]">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-ivory)]">{userName}</p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">{userRole}</p>
            </div>
          </div>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#C49A55]" />
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Rail */}
      <div className="hidden lg:block lg:w-[220px] lg:shrink-0">{sidebarBody}</div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
};
