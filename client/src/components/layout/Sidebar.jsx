'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  ChevronDown,
  Send,
  Handshake,
  UserCircle,
  LayoutDashboard,
  ListTodo,
  GitBranch,
  Images,
  Sparkles,
  ShieldCheck,
  Edit3,
  CalendarClock,
  Rss,
  MessagesSquare,
  BarChart3,
  RadioTower,
  BriefcaseBusiness,
  ClipboardList,
  Building2,
  Users,
  Activity,
  ServerCog,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

import { AnimatedButton } from '../ui/AnimatedButton';
import WorkspaceSwitcher from './WorkspaceSwitcher';
import { ROLES, hasRole, getRoleLabel } from '../../lib/roles';
import { TEAM_PERMISSIONS, canInTeam, getActiveTeam, onWorkspaceChange } from '../../lib/teams';

export const DASHBOARD_ITEM = {
  href: '/dashboard',
  label: 'Dashboard',
  icon: LayoutDashboard,
  roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP]
};

export const PILLARS = [
  {
    id: 'my-work',
    label: 'My Work',
    icon: Briefcase,
    items: [
      { href: '/my-work', label: 'Tasks & Work', icon: ListTodo, roles: [ROLES.CONTENT_CREATOR] },
      { href: '/campaigns', label: 'Campaigns', icon: GitBranch, roles: [ROLES.CONTENT_CREATOR] },
      { href: '/media', label: 'Media Library', icon: Images, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.MEDIA_UPLOAD },
      { href: '/scripting', label: 'AI Writer', icon: Sparkles, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.SCRIPT_USE },
      { href: '/review', label: 'Approvals', icon: ShieldCheck, roles: [ROLES.CONTENT_CREATOR] }
    ]
  },
  {
    id: 'social-hub',
    label: 'Social Hub',
    icon: Send,
    items: [
      { href: '/compose', label: 'Create Post', icon: Edit3, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.VARIANT_GENERATE },
      { href: '/publishing', label: 'Schedule & Queue', icon: CalendarClock, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.PUBLISH_SCHEDULE },
      { href: '/posts', label: 'Published Posts', icon: Rss, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.ANALYTICS_VIEW },
      { href: '/inbox', label: 'Inbox', icon: MessagesSquare, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.INBOX_REPLY },
      { href: '/analytics', label: 'Insights', icon: BarChart3, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.ANALYTICS_VIEW },
      { href: '/accounts', label: 'Connected Accounts', icon: RadioTower, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP], permission: TEAM_PERMISSIONS.ACCOUNTS_MANAGE }
    ]
  },
  {
    id: 'brand-collabs',
    label: 'Brand Collabs',
    icon: Handshake,
    items: [
      { href: '/brand-circulars', label: 'Opportunities', icon: BriefcaseBusiness, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP] },
      { href: '/applications', label: 'Applications', icon: ClipboardList, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP] },
      { href: '/brand-profile', label: 'Brand Profile', icon: Building2, roles: [ROLES.BRAND_REP] }
    ]
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: UserCircle,
    items: [
      { href: '/profile', matchPrefix: '/profile', label: 'My Profile', icon: UserCircle, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP, ROLES.ADMIN] },
      { href: '/team', label: 'Team', icon: Users, roles: [ROLES.CONTENT_CREATOR] },
      { href: '/activity', label: 'Activity', icon: Activity, roles: [ROLES.CONTENT_CREATOR, ROLES.BRAND_REP] },
      { href: '/admin', label: 'Admin', icon: ServerCog, roles: [ROLES.ADMIN] }
    ]
  }
];

export const NAV_GROUPS = PILLARS;

export function resolveItemHref(item, user) {
  if (item.href === '/profile') {
    const id = user?._id || user?.id;
    return id ? `/profile/${id}` : '/profile/edit';
  }
  return item.href;
}

export function isItemActive(item, pathname) {
  const base = item.matchPrefix || item.href;
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function visiblePillarsFor(user, team = null) {
  return PILLARS
    .map(pillar => ({
      ...pillar,
      items: pillar.items
        .filter(
          i =>
            (!i.roles || i.roles.some(r => hasRole(user, r))) &&
            (!i.permission || canInTeam(team, i.permission))
        )
        .map(i => ({ ...i, resolvedHref: resolveItemHref(i, user) }))
    }))
    .filter(p => p.items.length > 0);
}

export const visibleGroupsFor = visiblePillarsFor;

export function isDashboardRoute(pathname) {
  return pathname === '/dashboard' || pathname.startsWith('/dashboard/');
}

export function findActivePillar(pathname, pillars) {
  if (isDashboardRoute(pathname)) return null;
  return (
    pillars.find(pillar => pillar.items.some(item => isItemActive(item, pathname))) ||
    null
  );
}

const SQUARE = 'h-10 w-10';

function PillarRow({ pillar, active, open, expanded, onToggle }) {
  const Icon = pillar.icon;
  const href = pillar.items[0]?.resolvedHref || '/my-work';

  const rowClasses = `focus-ring group relative flex w-full items-center rounded-xl transition-colors ${
    expanded ? 'gap-3 px-3 py-2.5 text-left' : `mx-auto justify-center ${SQUARE}`
  } ${
    active
      ? 'border border-[var(--olive-line)] bg-[var(--olive-soft)] text-[var(--text)]'
      : 'border border-transparent text-[var(--text-2)] hover:bg-[var(--surface2)] hover:text-[var(--text)]'
  }`;

  if (!expanded) {
    return (
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        title={pillar.label}
        className={rowClasses}
      >
        <Icon
          size={18}
          strokeWidth={1.8}
          className={`shrink-0 transition-colors ${
            active ? 'text-[var(--text)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'
          }`}
        />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={rowClasses}
    >
      <Icon
        size={18}
        strokeWidth={1.8}
        className={`shrink-0 transition-colors ${
          active ? 'text-[var(--text)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'
        }`}
      />
      <span className={`min-w-0 flex-1 truncate text-sm ${active ? 'font-semibold' : 'font-medium'}`}>
        {pillar.label}
      </span>
      <ChevronDown
        size={15}
        className={`shrink-0 text-[var(--muted)] transition-transform duration-200 ${
          open ? 'rotate-180 text-[var(--text)]' : ''
        }`}
      />
    </button>
  );
}

function ProfileFooter({ user, expanded, onSignOut }) {
  const name = user?.name || 'Account';
  const initials =
    name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'CO';
  const profileHref = user?._id || user?.id ? `/profile/${user._id || user.id}` : '/profile/edit';

  const avatar = (
    <span className={`relative flex shrink-0 items-center justify-center ${SQUARE}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--olive-line)] bg-[var(--olive-soft)] text-[11px] font-semibold text-[var(--text)]">
        {initials}
      </span>
    </span>
  );

  if (!expanded) {
    return (
      <div className="mt-2 flex shrink-0 flex-col items-center gap-1 border-t border-[var(--border)] pt-3">
        <Link
          href={profileHref}
          title={name}
          className={`focus-ring flex items-center justify-center rounded-xl transition-colors hover:bg-[var(--surface2)] ${SQUARE}`}
        >
          {avatar}
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          title="Sign out"
          className={`focus-ring flex items-center justify-center rounded-xl text-[var(--muted)] transition-colors hover:bg-danger/10 hover:text-danger ${SQUARE}`}
        >
          <LogOut size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-2 shrink-0 border-t border-[var(--border)] pt-3">
      <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-1.5">
        <Link
          href={profileHref}
          className="focus-ring flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 transition-colors hover:bg-[var(--surface3)]"
        >
          {avatar}
          <span className="min-w-0 flex-1 overflow-hidden text-left">
            <span className="block truncate text-xs font-medium text-[var(--text)]">{name}</span>
            <span className="block truncate text-[11px] text-[var(--muted)]">
              {user ? getRoleLabel(user.role) : 'Signed out'}
            </span>
          </span>
        </Link>

        <AnimatedButton
          variant="ghost"
          size="icon"
          onClick={onSignOut}
          aria-label="Sign out"
          title="Sign out"
          className="shrink-0 hover:bg-danger/10 hover:text-danger"
        >
          <LogOut size={15} />
        </AnimatedButton>
      </div>
    </div>
  );
}

export default function Sidebar({ user, expanded, onSignOut, onToggleRail }) {
  const pathname = usePathname();
  const [activeTeam, setActiveTeam] = useState(null);

  useEffect(() => {
    setActiveTeam(getActiveTeam());
    return onWorkspaceChange(() => setActiveTeam(getActiveTeam()));
  }, []);

  const pillars = visiblePillarsFor(user, activeTeam);
  const activePillar = findActivePillar(pathname, pillars);
  const dashboardActive = isDashboardRoute(pathname);
  const showDashboard = DASHBOARD_ITEM.roles.some(r => hasRole(user, r));
  const showWorkspaces = hasRole(user, ROLES.CONTENT_CREATOR);
  const [openPillars, setOpenPillars] = useState(() =>
    activePillar ? { [activePillar.id]: true } : {}
  );

  useEffect(() => {
    if (activePillar?.id) {
      setOpenPillars(prev => (prev[activePillar.id] ? prev : { ...prev, [activePillar.id]: true }));
    }
  }, [activePillar?.id]);

  const togglePillar = id => {
    setOpenPillars(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <div className="shrink-0">
        <div className={`mb-4 flex items-center gap-2 ${expanded ? '' : 'flex-col'}`}>
          {onToggleRail && !expanded ? (
            <button
              type="button"
              onClick={onToggleRail}
              aria-label="Expand sidebar"
              aria-expanded={false}
              title="Expand sidebar"
              className="focus-ring mb-2 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface2)] hover:text-[var(--text)]"
            >
              <PanelLeftOpen size={17} />
            </button>
          ) : null}

          <Link
            href="/dashboard"
            title={expanded ? undefined : 'CreatorOps'}
            className={`focus-ring flex min-w-0 items-center rounded-xl py-1 ${
              expanded ? 'flex-1 gap-2.5 px-1' : 'justify-center'
            }`}
          >
            <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface2)] ${SQUARE}`}>
              <img src="/logo.jpeg" alt="" width={26} height={26} className="rounded-lg" />
            </span>
            {expanded ? (
              <span className="min-w-0 overflow-hidden whitespace-nowrap">
                <span className="block text-sm font-semibold leading-tight tracking-tight text-[var(--text)]">
                  CreatorOps
                </span>
              </span>
            ) : null}
          </Link>

          {onToggleRail && expanded ? (
            <button
              type="button"
              onClick={onToggleRail}
              aria-label="Collapse sidebar"
              aria-expanded
              title="Collapse sidebar"
              className="focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface2)] hover:text-[var(--text)]"
            >
              <PanelLeftClose size={17} />
            </button>
          ) : null}
        </div>

        {showWorkspaces ? <WorkspaceSwitcher expanded={expanded} /> : null}
      </div>

      <nav aria-label="Primary navigation" className="rail-scroll flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden py-2">
        {showDashboard ? (
          <Link
            href={DASHBOARD_ITEM.href}
            aria-current={dashboardActive ? 'page' : undefined}
            title={expanded ? undefined : DASHBOARD_ITEM.label}
            className={`focus-ring group relative mb-1 flex items-center rounded-xl transition-colors ${
              expanded ? 'gap-3 px-3 py-2.5' : `mx-auto justify-center ${SQUARE}`
            } ${
              dashboardActive
                ? 'border border-[var(--olive-line)] bg-[var(--olive-soft)] text-[var(--text)]'
                : 'border border-transparent text-[var(--text-2)] hover:bg-[var(--surface2)] hover:text-[var(--text)]'
            }`}
          >
            <LayoutDashboard
              size={18}
              strokeWidth={1.8}
              className={`shrink-0 transition-colors ${
                dashboardActive ? 'text-[var(--text)]' : 'text-[var(--muted)] group-hover:text-[var(--text)]'
              }`}
            />
            {expanded ? (
              <span className={`min-w-0 flex-1 truncate text-sm ${dashboardActive ? 'font-semibold' : 'font-medium'}`}>
                {DASHBOARD_ITEM.label}
              </span>
            ) : null}
            {dashboardActive && expanded ? (
              <span aria-hidden className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
            ) : null}
          </Link>
        ) : null}

        {showDashboard ? <div aria-hidden className="mx-2 mb-1 h-px bg-[var(--border)]" /> : null}

        {pillars.map(pillar => {
          const isActive = activePillar?.id === pillar.id;
          const isOpen = Boolean(openPillars[pillar.id]);
          return (
            <div key={pillar.id} className="space-y-1">
              <PillarRow
                pillar={pillar}
                active={isActive}
                open={isOpen}
                expanded={expanded}
                onToggle={() => togglePillar(pillar.id)}
              />
              <AnimatePresence initial={false}>
                {expanded && isOpen ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="ml-4 space-y-0.5 border-l-2 border-[var(--border-strong)] pl-3 pt-1 pb-1">
                      {pillar.items.map(item => {
                        const subActive = isItemActive(item, pathname);
                        const SubIcon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.resolvedHref}
                            aria-current={subActive ? 'page' : undefined}
                            className={`focus-ring flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                              subActive
                                ? 'bg-[var(--accent-soft)] font-semibold text-[var(--text)]'
                                : 'font-medium text-[var(--text-2)] hover:bg-[var(--surface2)] hover:text-[var(--text)]'
                            }`}
                          >
                            {SubIcon ? (
                              <SubIcon
                                size={14}
                                strokeWidth={1.8}
                                className={`shrink-0 ${
                                  subActive ? 'text-[var(--text)]' : 'text-[var(--text-2)]'
                                }`}
                              />
                            ) : null}
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {subActive ? (
                              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                            ) : null}
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      <ProfileFooter user={user} expanded={expanded} onSignOut={onSignOut} />
    </>
  );
}
