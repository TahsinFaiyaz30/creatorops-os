'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

import { Sidebar as SidebarProvider, DesktopSidebar } from '../ui/sidebar';
import SidebarNav, { visiblePillarsFor, findActivePillar, isDashboardRoute, isItemActive } from './Sidebar';
import BottomNav from './BottomNav';
import NotificationBell from '../notifications/NotificationBell';
import FloatingCalendarDrawer from '../calendar/FloatingCalendarDrawer';
import RoleBadge from './RoleBadge';
import { getToken, getUser, saveSession, clearSession } from '../../lib/auth';
import { getActiveTeam, onWorkspaceChange } from '../../lib/teams';
import { api } from '../../lib/api';

export default function AppShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [activeTeam, setActiveTeam] = useState(null);
  const [ready, setReady] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('creatorops.railCollapsed') !== '1';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('creatorops.railCollapsed', railOpen ? '0' : '1');
    } catch (_error) {
      /* ignore */
    }
  }, [railOpen]);

  useEffect(() => {
    setActiveTeam(getActiveTeam());
    return onWorkspaceChange(() => setActiveTeam(getActiveTeam()));
  }, []);

  useEffect(() => { setNavOpen(false); }, [pathname]);

  useEffect(() => {
    const token = getToken();
    const cachedUser = getUser();
    if (!token) { setReady(true); router.replace('/login'); return; }
    if (cachedUser) setUser(cachedUser);
    api.get('/api/auth/me')
      .then(payload => {
        setUser(payload.user);
        saveSession({ token, user: payload.user });
      })
      .catch(() => router.replace('/login'))
      .finally(() => setReady(true));
  }, [router]);

  const signOut = () => {
    clearSession();
    router.replace('/login');
  };

  const pillars = useMemo(() => visiblePillarsFor(user, activeTeam), [user, activeTeam]);
  const activePillar = useMemo(() => findActivePillar(pathname, pillars), [pathname, pillars]);

  if (!ready && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
          <span className="text-xs text-[var(--muted)]">Loading…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg)]">
      <SidebarProvider open={railOpen} setOpen={() => {}}>
        <DesktopSidebar className="sticky top-0 h-screen justify-between gap-4 border-r border-[var(--border)] bg-[var(--surface)] px-3 py-4 dark:bg-[var(--surface)]">
          <SidebarNav
            user={user}
            expanded={railOpen}
            onSignOut={signOut}
            onToggleRail={() => setRailOpen(value => !value)}
          />
        </DesktopSidebar>

        <AnimatePresence>
          {navOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setNavOpen(false)}
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="fixed inset-y-0 left-0 z-50 flex w-[80vw] max-w-xs flex-col justify-between border-r border-[var(--border)] bg-[var(--surface)] p-4 md:hidden"
              >
                <button
                  type="button"
                  onClick={() => setNavOpen(false)}
                  aria-label="Close navigation"
                  className="focus-ring absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"
                >
                  <X size={17} />
                </button>
                <SidebarNav user={user} expanded onSignOut={signOut} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </SidebarProvider>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-[var(--border)] bg-[var(--bg)]/90 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            aria-label="Open navigation"
            className="focus-ring -ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface2)] hover:text-[var(--text)] md:hidden"
          >
            <Menu size={18} />
          </button>

          <span className="min-w-0 truncate text-sm font-semibold tracking-tight text-[var(--text)]">
            {isDashboardRoute(pathname) ? 'Dashboard' : activePillar?.label || 'Workspace'}
          </span>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:block"><RoleBadge user={user} /></span>
            <NotificationBell />
          </div>
        </header>

        {/* Pillar sub-navigation tabs */}
        {activePillar && activePillar.items.length > 1 ? (
          <div className="border-b border-[var(--border)] bg-[var(--bg)] px-4 sm:px-6">
            <nav
              aria-label={`${activePillar.label} sections`}
              className="rail-scroll -mb-px flex items-center gap-1 overflow-x-auto"
            >
              {activePillar.items.map(item => {
                const active = isItemActive(item, pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.resolvedHref}
                    aria-current={active ? 'page' : undefined}
                    className={`focus-ring relative shrink-0 px-3 py-2.5 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[var(--text)]'
                        : 'text-[var(--muted)] hover:text-[var(--text-2)]'
                    }`}
                  >
                    {item.label}
                    {active ? (
                      <span
                        aria-hidden
                        className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[var(--accent)]"
                      />
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        ) : null}

        <main className="flex-1 overflow-x-hidden px-4 py-6 pb-24 sm:px-6 md:pb-8">
          {children}
        </main>
      </div>

      <BottomNav user={user} />
      <FloatingCalendarDrawer />
    </div>
  );
}
