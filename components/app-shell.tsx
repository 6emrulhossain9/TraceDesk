'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CheckSquare,
  ChevronRight,
  Compass,
  FlaskConical,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Target,
  User,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { deriveNotifications, searchWorkspace } from '@/lib/domain';
import { useWorkspace } from './workspace-provider';
import { Button, Input } from './ui-primitives';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Command Center', icon: LayoutDashboard },
      { href: '/skills', label: 'Skills', icon: Target },
      { href: '/roadmaps', label: 'Roadmaps', icon: Compass },
      { href: '/labs', label: 'Cyber Labs', icon: FlaskConical },
      { href: '/knowledge', label: 'Knowledge Base', icon: BookOpen },
    ],
  },
  {
    label: 'Execution',
    items: [
      { href: '/projects', label: 'Projects', icon: FolderKanban },
      { href: '/portfolio', label: 'Public Portfolio', icon: Globe },
      { href: '/career', label: 'Career Tracker', icon: Briefcase },
      { href: '/productivity', label: 'Productivity', icon: CheckSquare },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { href: '/ai-mentor', label: 'AI Mentor', icon: Sparkles },
      { href: '/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function buildBreadcrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean);
  const labelMap: Record<string, string> = {
    dashboard: 'Command Center',
    skills: 'Skills',
    roadmaps: 'Roadmaps',
    labs: 'Cyber Labs',
    knowledge: 'Knowledge Base',
    projects: 'Projects',
    portfolio: 'Public Portfolio',
    career: 'Career Tracker',
    applications: 'Applications',
    interviews: 'Interviews',
    education: 'Education',
    productivity: 'Productivity',
    tasks: 'Tasks',
    goals: 'Goals',
    habits: 'Habits',
    focus: 'Focus Timer',
    'ai-mentor': 'AI Mentor',
    analytics: 'Analytics',
    settings: 'Settings',
    profile: 'Profile',
    onboarding: 'Onboarding',
  };
  return segments.map((seg, idx) => ({
    label: labelMap[seg] || (seg.length > 18 ? 'Detail' : seg),
    href: `/${segments.slice(0, idx + 1).join('/')}`,
  }));
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    mode,
    data,
    theme,
    toggleTheme,
    signIn,
    signOutUser,
    enterSandbox,
    loading,
  } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const breadcrumbs = useMemo(() => buildBreadcrumbs(pathname), [pathname]);
  const notifications = useMemo(() => deriveNotifications(data), [data]);
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const searchResults = useMemo(
    () => searchWorkspace(data, searchQuery),
    [data, searchQuery],
  );

  // Check for ?autostart=1 so preview / automated tests can jump directly into template sandbox
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && mode === 'unauthenticated') {
      enterSandbox(true, 'soc-analyst');
    }
  }, [mode, enterSandbox]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (loading && mode === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--td-bg)]">
        <div className="text-sm text-[var(--td-ink-muted)] font-mono-data">Loading TraceDeck…</div>
      </div>
    );
  }

  if (mode === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-[var(--td-bg)] flex items-center justify-center p-6 td-drafting-grid">
        <div className="w-full max-w-md rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <Shield className="w-5 h-5 text-[var(--td-primary)]" />
            <span className="font-display text-xl font-semibold tracking-tight text-[var(--td-ink)]">
              TraceDeck
            </span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-[var(--td-ink)] text-balance">
            Sign in to your personal workspace
          </h1>
          <p className="mt-2 text-sm text-[var(--td-ink-muted)] leading-relaxed">
            Connect with Google to store your skills, cyber labs, technical notes, projects, and career applications in your private PostgreSQL account.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button variant="primary" onClick={() => void signIn()} className="w-full">
              Continue with Google
            </Button>
            <Button
              variant="secondary"
              onClick={() => enterSandbox(true, 'soc-analyst')}
              className="w-full"
            >
              Open Template Preview Sandbox
            </Button>
            <Link
              href="/"
              className="text-center text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mt-2"
            >
              Return to TraceDeck overview
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalHits =
    searchResults.skills.length +
    searchResults.labs.length +
    searchResults.notes.length +
    searchResults.projects.length +
    searchResults.tasks.length +
    searchResults.applications.length;

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[var(--td-surface)] border-r border-[var(--td-border)]">
      <div className="flex items-center justify-between h-14 px-4 border-b border-[var(--td-border)] shrink-0">
        <Link
          href="/dashboard"
          onClick={() => isMobile && setMobileOpen(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <Shield className="w-4 h-4 text-[var(--td-primary)] shrink-0" />
          {(!collapsed || isMobile) && (
            <span className="font-display text-base font-semibold tracking-tight text-[var(--td-ink)] whitespace-nowrap">
              TraceDeck
            </span>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded text-[var(--td-ink-muted)] hover:text-[var(--td-ink)]"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1 rounded text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)] cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5" aria-label="Primary">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[var(--td-ink-subtle)]">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && setMobileOpen(false)}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={cn(
                      'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors whitespace-nowrap',
                      active
                        ? 'bg-[var(--td-accent-soft)] text-[var(--td-primary)] font-medium'
                        : 'text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)]',
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[var(--td-border)] shrink-0">
        <Link
          href="/profile"
          onClick={() => isMobile && setMobileOpen(false)}
          className="flex items-center gap-2.5 p-1.5 rounded-md hover:bg-[var(--td-surface-subtle)] transition-colors"
        >
          <img
            src="/images/avatar-operator.jpg"
            alt={data.profile.displayName || 'Profile avatar'}
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-md object-cover border border-[var(--td-border)] shrink-0"
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[var(--td-ink)] truncate">
                {data.profile.displayName || 'Researcher'}
              </div>
              <div className="text-[11px] text-[var(--td-ink-subtle)] truncate">
                {mode === 'cloud' ? data.profile.targetRole || 'Synced account' : 'Local preview'}
              </div>
            </div>
          )}
        </Link>
        {(!collapsed || isMobile) && (
          <div className="mt-2 flex items-center gap-1">
            {mode === 'sandbox' ? (
              <Button variant="primary" size="sm" onClick={() => void signIn()} className="w-full">
                Sign in to sync
              </Button>
            ) : (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] rounded-md hover:bg-[var(--td-surface-subtle)] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--td-bg)] text-[var(--td-ink)]">
      {/* Desktop persistent sidebar */}
      <aside
        className={cn(
          'hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-150',
          collapsed ? 'w-[68px]' : 'w-[244px]',
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile slide-out drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] h-full">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main content column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 flex items-center justify-between gap-4 bg-[var(--td-bg)]/95 backdrop-blur-sm border-b border-[var(--td-border)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={bc.href}>
                  {idx > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--td-ink-subtle)] shrink-0" />
                  )}
                  <Link
                    href={bc.href}
                    className={cn(
                      'truncate whitespace-nowrap',
                      idx === breadcrumbs.length - 1
                        ? 'font-medium text-[var(--td-ink)]'
                        : 'text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hidden sm:inline',
                    )}
                  >
                    {bc.label}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search workspace"
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs text-[var(--td-ink-muted)] bg-[var(--td-surface)] border border-[var(--td-border)] hover:border-[var(--td-border-strong)] cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <span className="hidden md:inline font-mono-data text-[10px] text-[var(--td-ink-subtle)]">
                ⌘K
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-md text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="sr-only">{unreadCount} unread notifications</span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--td-border)] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--td-ink)]">
                      Notifications ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--td-border)]">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-xs text-[var(--td-ink-muted)] text-center">
                        No upcoming alerts or overdue items.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            router.push(n.href);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-[var(--td-surface-subtle)] transition-colors cursor-pointer"
                        >
                          <div className="text-xs font-medium text-[var(--td-ink)]">{n.title}</div>
                          {n.body && (
                            <div className="text-[11px] text-[var(--td-ink-muted)] mt-0.5">{n.body}</div>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void toggleTheme()}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-md text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              href="/profile"
              aria-label="Open profile"
              className="p-2 rounded-md text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)] hidden sm:inline-flex"
            >
              <User className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {mode === 'sandbox' && (
          <div className="px-4 sm:px-6 py-2 bg-[var(--td-accent-soft)] border-b border-[var(--td-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--td-primary)]">
            <span>
              Template preview mode · Changes stay in this browser until you sign in with Google to sync with PostgreSQL.
            </span>
            <button
              type="button"
              onClick={() => void signIn()}
              className="font-medium underline underline-offset-2 hover:opacity-80 cursor-pointer whitespace-nowrap"
            >
              Sign in with Google
            </button>
          </div>
        )}

        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>

      {/* Universal search dialog */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Global workspace search"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="w-full max-w-xl rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] shadow-xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--td-border)]">
              <Search className="w-4 h-4 text-[var(--td-ink-subtle)]" />
              <Input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, labs, notes, projects, tasks, applications…"
                className="border-0 focus:ring-0 px-0 bg-transparent min-h-[32px]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)]"
              >
                Esc
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {!searchQuery.trim() ? (
                <p className="text-xs text-[var(--td-ink-muted)] px-2 py-4 text-center">
                  Start typing to search across every TraceDeck module.
                </p>
              ) : totalHits === 0 ? (
                <p className="text-xs text-[var(--td-ink-muted)] px-2 py-4 text-center">
                  No matching records found for “{searchQuery}”.
                </p>
              ) : (
                <>
                  {searchResults.skills.length > 0 && (
                    <div>
                      <div className="px-2 text-[11px] font-medium text-[var(--td-ink-subtle)] mb-1">
                        Skills
                      </div>
                      {searchResults.skills.slice(0, 5).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            router.push(`/skills/${s.id}`);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded text-sm hover:bg-[var(--td-surface-subtle)] flex justify-between gap-3"
                        >
                          <span className="truncate">{s.name}</span>
                          <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                            {s.currentProficiency}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.labs.length > 0 && (
                    <div>
                      <div className="px-2 text-[11px] font-medium text-[var(--td-ink-subtle)] mb-1">
                        Cyber Labs
                      </div>
                      {searchResults.labs.slice(0, 5).map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            router.push(`/labs/${l.id}`);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded text-sm hover:bg-[var(--td-surface-subtle)] flex justify-between gap-3"
                        >
                          <span className="truncate">{l.title}</span>
                          <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                            {l.platform}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.notes.length > 0 && (
                    <div>
                      <div className="px-2 text-[11px] font-medium text-[var(--td-ink-subtle)] mb-1">
                        Knowledge Notes
                      </div>
                      {searchResults.notes.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            router.push(`/knowledge/${n.id}`);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded text-sm hover:bg-[var(--td-surface-subtle)] flex justify-between gap-3"
                        >
                          <span className="truncate">{n.title}</span>
                          <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                            {n.folderName}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.projects.length > 0 && (
                    <div>
                      <div className="px-2 text-[11px] font-medium text-[var(--td-ink-subtle)] mb-1">
                        Projects
                      </div>
                      {searchResults.projects.slice(0, 5).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            router.push(`/projects/${p.id}`);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded text-sm hover:bg-[var(--td-surface-subtle)] flex justify-between gap-3"
                        >
                          <span className="truncate">{p.name}</span>
                          <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                            {p.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.tasks.length > 0 && (
                    <div>
                      <div className="px-2 text-[11px] font-medium text-[var(--td-ink-subtle)] mb-1">
                        Tasks
                      </div>
                      {searchResults.tasks.slice(0, 5).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            router.push('/productivity/tasks');
                          }}
                          className="w-full text-left px-2.5 py-2 rounded text-sm hover:bg-[var(--td-surface-subtle)] flex justify-between gap-3"
                        >
                          <span className="truncate">{t.title}</span>
                          <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                            {t.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.applications.length > 0 && (
                    <div>
                      <div className="px-2 text-[11px] font-medium text-[var(--td-ink-subtle)] mb-1">
                        Career Applications
                      </div>
                      {searchResults.applications.slice(0, 5).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            router.push('/career/applications');
                          }}
                          className="w-full text-left px-2.5 py-2 rounded text-sm hover:bg-[var(--td-surface-subtle)] flex justify-between gap-3"
                        >
                          <span className="truncate">
                            {a.company} — {a.position}
                          </span>
                          <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                            {a.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
