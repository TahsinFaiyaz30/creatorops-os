'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  Inbox,
  Plus
} from 'lucide-react';

import {
  Button,
  EmptyState,
  Page,
  PageHeader,
  Section,
  Skeleton
} from '../ds';
import { api } from '../../lib/api';
import { formatPlatform } from '../../lib/platforms';
import { useToastState } from '../ui/toast';

export default function BrandDashboard() {
  const [applications, setApplications] = useState(null);
  const [circulars, setCirculars] = useState([]);
  const [summary, setSummary] = useState(null);
  const [, setError] = useToastState('danger');

  useEffect(() => {
    Promise.allSettled([
      api.get('/api/applications'),
      api.get('/api/brand-circulars'),
      api.get('/api/social/analytics/summary')
    ]).then(([apps, circs, stats]) => {
      if (apps.status === 'rejected') setError(apps.reason?.message || 'Could not load applications.');
      setApplications(apps.value?.data?.applications || []);
      setCirculars(circs.value?.data?.circulars || []);
      setSummary(stats.value?.data?.summary || null);
    });
  }, []);

  const pendingApps = useMemo(
    () => (applications || []).filter(a => ['submitted', 'viewed', 'shortlisted'].includes(a.status)),
    [applications]
  );

  const openCirculars = circulars.filter(c => c.status === 'published');

  const summaryPills = [
    { label: 'Needs Review', value: pendingApps.length, dot: 'bg-[var(--ochre)]', href: '/applications' },
    { label: 'Open Opportunities', value: openCirculars.length, dot: 'bg-[var(--accent)]', href: '/brand-circulars' },
    { label: 'Published Posts', value: summary?.totalPublishedPosts ?? 0, dot: 'bg-[var(--text)]', href: '/analytics' }
  ];

  return (
    <Page className="space-y-8">
      <PageHeader
        title="Dashboard"
        actions={
          <Button as={Link} href="/brand-circulars/create" variant="primary" size="md">
            <Plus className="h-4 w-4" />
            New Opportunity
          </Button>
        }
      />

      {/* Compact interactive summary pill bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {summaryPills.map(pill => (
          <Link
            key={pill.label}
            href={pill.href}
            className="focus-ring inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 transition-colors hover:border-[var(--text)] hover:bg-[#ffffff]"
          >
            <span aria-hidden className={`h-2 w-2 rounded-full ${pill.dot}`} />
            <span className="text-xs font-medium text-[var(--text-2)]">{pill.label}</span>
            <span className="text-sm font-bold tabular-nums text-[var(--text)]">{pill.value}</span>
          </Link>
        ))}
      </div>

      {/* Two-lane split: Applicant Timeline + Open Opportunities */}
      <div className="grid gap-8 lg:grid-cols-12">
        <Section
          title="Applications to Review"
          className="lg:col-span-7"
          actions={
            <Link
              href="/applications"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-2)] hover:text-[var(--text)]"
            >
              All applications
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {!applications ? (
            <div className="space-y-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : pendingApps.length === 0 ? (
            <EmptyState title="No pending applications" />
          ) : (
            <ol className="relative ml-3 space-y-5 border-l-2 border-[var(--border)] pl-6 pt-1">
              {pendingApps.slice(0, 6).map(app => (
                <li key={app._id} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[35px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#ffffff] bg-[var(--ochre)] text-[#ffffff]"
                  >
                    <Inbox className="h-3 w-3" />
                  </span>
                  <Link
                    href={`/applications/${app._id}/creator`}
                    className="focus-ring group flex items-center justify-between gap-3 rounded-lg py-0.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                        {app.creatorId?.name || 'Creator'} — {app.circularId?.title || 'Opportunity'}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        {(app.commonPlatforms || []).map(formatPlatform).join(' · ') || app.status}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface2)] px-3 py-1 text-xs font-medium text-[var(--text)] transition-colors group-hover:bg-[var(--text)] group-hover:text-[#ffffff]">
                      Review
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <Section
          title="Open Opportunities"
          className="lg:col-span-5"
          actions={
            <Link
              href="/brand-circulars"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-2)] hover:text-[var(--text)]"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {openCirculars.length === 0 ? (
            <EmptyState
              icon={BriefcaseBusiness}
              title="No open opportunities"
              action={
                <Button as={Link} href="/brand-circulars/create" size="sm" variant="secondary">
                  Create opportunity
                </Button>
              }
            />
          ) : (
            <ul className="space-y-1">
              {openCirculars.slice(0, 5).map(circ => (
                <li key={circ._id}>
                  <Link
                    href={`/brand-circulars/${circ._id}`}
                    className="focus-ring group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--surface)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--text)]">{circ.title}</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                        {(circ.platforms || []).map(formatPlatform).join(' · ') || 'Open'}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text)]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </Page>
  );
}
