'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  Plus,
  ShieldCheck
} from 'lucide-react';

import AppShell from '../../components/layout/AppShell';
import CombinedStatsGraph from '../../components/statistics/CombinedStatsGraph';
import BrandDashboard from '../../components/dashboard/BrandDashboard';
import { api } from '../../lib/api';
import { getUser } from '../../lib/auth';
import { isBrandRep } from '../../lib/roles';
import { formatPlatform } from '../../lib/platforms';
import { useToastState } from '../../components/ui/toast';
import {
  Button,
  EmptyState,
  Notice,
  Page,
  PageHeader,
  Section,
  Skeleton
} from '../../components/ds';

const compact = value => {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return String(n);
};

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState([]);
  const [publishJobs, setPublishJobs] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [accountsCount, setAccountsCount] = useState(0);
  const [statistics, setStatistics] = useState(null);
  const [, setMessage] = useToastState('info');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const results = await Promise.allSettled([
      api.get('/api/campaigns'),
      api.get('/api/publish/jobs'),
      api.get('/api/platform-connections'),
      api.get('/api/statistics/creator'),
      api.get('/api/approvals/pending')
    ]);

    setCampaigns(results[0].value?.data?.campaigns || []);
    setPublishJobs(results[1].value?.data?.publishJobs || []);
    setAccountsCount(results[2].value?.data?.connections?.length || 0);
    setStatistics(results[3].value?.data?.statistics || null);
    setApprovals(results[4].value?.data?.approvals || results[4].value?.data?.requests || []);
    setLoading(false);
  };

  useEffect(() => {
    setUser(getUser());
    load().catch(err => {
      setMessage(err.message);
      setLoading(false);
    });
  }, []);

  const snapshot = async () => {
    setBusy(true);
    try {
      await api.post('/api/statistics/snapshot', {});
      setMessage('Snapshot saved.');
      await load();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const timelineItems = useMemo(() => {
    const items = [];

    for (const approval of approvals.slice(0, 4)) {
      const title =
        approval.targetTitle ||
        approval.deliverableId?.title ||
        approval.contentItemId?.title ||
        approval.variantId?.platform ||
        'Approval item';
      items.push({
        id: `approval-${approval._id}`,
        kind: 'approval',
        title,
        meta: 'Needs your approval',
        cta: 'Review',
        href: '/review'
      });
    }

    const activeJobs = publishJobs.filter(j =>
      ['queued', 'processing', 'publishing', 'paused'].includes(j.status)
    );
    for (const job of activeJobs.slice(0, 4)) {
      const title =
        job.caption?.trim()?.slice(0, 64) ||
        job.title ||
        `${formatPlatform(job.platform)} post`;
      items.push({
        id: `job-${job._id}`,
        kind: 'publishing',
        title,
        meta: `${formatPlatform(job.platform)} · ${job.status}`,
        cta: 'Queue',
        href: '/publishing'
      });
    }

    return items;
  }, [approvals, publishJobs]);

  if (isBrandRep(user)) {
    return (
      <AppShell>
        <BrandDashboard user={user} />
      </AppShell>
    );
  }

  const combined = statistics?.combinedStats || {};
  const queuedCount = publishJobs.filter(j =>
    ['queued', 'processing', 'publishing'].includes(j.status)
  ).length;

  const summaryPills = [
    { label: 'Campaigns', value: campaigns.length, dot: 'bg-[var(--text)]', href: '/campaigns' },
    { label: 'Scheduled', value: queuedCount, dot: 'bg-[var(--accent)]', href: '/publishing' },
    { label: 'Total Views', value: compact(combined.views || 0), dot: 'bg-[var(--ochre)]', href: '/analytics' },
    { label: 'Accounts', value: accountsCount, dot: 'bg-[var(--border-strong)]', href: '/accounts' }
  ];

  return (
    <AppShell>
      <Page className="space-y-8">
        <PageHeader
          title="Dashboard"
          actions={
            <Button as={Link} href="/compose" variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Create Post
            </Button>
          }
        />

        {/* Compact interactive summary pill bar (no cards) */}
        <div className="flex flex-wrap items-center gap-2.5">
          {summaryPills.map(pill => (
            <Link
              key={pill.label}
              href={pill.href}
              className="focus-ring group inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 transition-colors hover:border-[var(--text)] hover:bg-[#ffffff]"
            >
              <span aria-hidden className={`h-2 w-2 rounded-full ${pill.dot}`} />
              <span className="text-xs font-medium text-[var(--text-2)]">{pill.label}</span>
              <span className="text-sm font-bold tabular-nums text-[var(--text)]">
                {pill.value}
              </span>
            </Link>
          ))}
        </div>

        {/* Live Operations — Two-lane workspace: Connected Timeline + Active Campaigns */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left lane: Connected vertical timeline for time-sensitive items */}
          <Section
            title="Up Next"
            className="lg:col-span-7"
            actions={
              <Link
                href="/publishing"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-2)] hover:text-[var(--text)]"
              >
                Schedule
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            ) : timelineItems.length === 0 ? (
              <EmptyState
                title="All caught up"
                action={
                  <Button as={Link} href="/compose" variant="secondary" size="sm">
                    Schedule a post
                  </Button>
                }
              />
            ) : (
              <ol className="relative ml-3 space-y-5 border-l-2 border-[var(--border)] pl-6 pt-1">
                {timelineItems.map(item => {
                  const isApproval = item.kind === 'approval';
                  const Icon = isApproval ? ShieldCheck : CalendarClock;
                  return (
                    <li key={item.id} className="relative">
                      <span
                        aria-hidden
                        className={`absolute -left-[35px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#ffffff] ${
                          isApproval
                            ? 'bg-[var(--ochre)] text-[#ffffff]'
                            : 'bg-[var(--accent)] text-[#ffffff]'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                      </span>

                      <Link
                        href={item.href}
                        className="focus-ring group flex items-center justify-between gap-3 rounded-lg py-0.5 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--muted)]">{item.meta}</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface2)] px-3 py-1 text-xs font-medium text-[var(--text)] transition-colors group-hover:bg-[var(--text)] group-hover:text-[#ffffff]">
                          {item.cta}
                          <ChevronRight className="h-3 w-3" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </Section>

          {/* Right lane: Clean minimal campaign index */}
          <Section
            title="Active Campaigns"
            className="lg:col-span-5"
            actions={
              <Link
                href="/campaigns"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-2)] hover:text-[var(--text)]"
              >
                View all
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
              </div>
            ) : campaigns.length === 0 ? (
              <EmptyState
                title="No campaigns yet"
                action={
                  <Button as={Link} href="/campaigns" variant="secondary" size="sm">
                    New campaign
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-1">
                {campaigns.slice(0, 5).map(campaign => (
                  <li key={campaign._id}>
                    <Link
                      href={`/campaigns/${campaign._id}`}
                      className="focus-ring group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--surface)]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--text)]">
                          {campaign.title || campaign.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                          {(campaign.platforms || []).map(formatPlatform).join(' · ') || 'No platforms'}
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

        {/* Platform Performance */}
        <Section
          title="Performance"
          actions={
            <Button variant="secondary" size="sm" onClick={snapshot} loading={busy}>
              Save snapshot
            </Button>
          }
        >
          {statistics?.unavailableMessage ? (
            <Notice tone="neutral">{statistics.unavailableMessage}</Notice>
          ) : null}
          <CombinedStatsGraph platformStats={statistics?.platformStats || []} />
        </Section>
      </Page>
    </AppShell>
  );
}
