'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard } from 'lucide-react';
import { visiblePillarsFor, findActivePillar, isDashboardRoute, DASHBOARD_ITEM } from './Sidebar';
import { hasRole } from '../../lib/roles';
import { getActiveTeam, onWorkspaceChange } from '../../lib/teams';

export default function BottomNav({ user }) {
  const pathname = usePathname();
  const [activeTeam, setActiveTeam] = useState(null);

  useEffect(() => {
    setActiveTeam(getActiveTeam());
    return onWorkspaceChange(() => setActiveTeam(getActiveTeam()));
  }, []);

  const pillars = visiblePillarsFor(user, activeTeam);
  const activePillar = findActivePillar(pathname, pillars);
  const showDashboard = DASHBOARD_ITEM.roles.some(r => hasRole(user, r));
  const dashboardActive = isDashboardRoute(pathname);

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-stretch border-t border-[var(--border)] bg-[var(--surface)] md:hidden"
    >
      {showDashboard ? (
        <Link
          href="/dashboard"
          aria-current={dashboardActive ? 'page' : undefined}
          className={`relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            dashboardActive ? 'text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text-2)]'
          }`}
        >
          {dashboardActive ? (
            <span className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-b-full bg-[var(--accent)]" />
          ) : null}
          <LayoutDashboard size={18} strokeWidth={dashboardActive ? 2 : 1.7} />
          <span className="truncate">Home</span>
        </Link>
      ) : null}

      {pillars.map(pillar => {
        const Icon = pillar.icon;
        const active = activePillar?.id === pillar.id;
        const href = pillar.items[0]?.resolvedHref || '/my-work';

        return (
          <Link
            key={pillar.id}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
              active ? 'text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text-2)]'
            }`}
          >
            {active ? (
              <span className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-b-full bg-[var(--accent)]" />
            ) : null}
            <Icon size={18} strokeWidth={active ? 2 : 1.7} />
            <span className="truncate">{pillar.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
