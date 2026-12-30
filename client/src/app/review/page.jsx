'use client';

import { useCallback, useEffect, useState } from 'react';
import { PackageCheck, ShieldCheck } from 'lucide-react';

import AppShell from '../../components/layout/AppShell';
import ApprovalQueue from '../../components/approvals/ApprovalQueue';
import TeamReviewQueue from '../../components/approvals/TeamReviewQueue';
import { Page } from '../../components/ds';
import { getUser } from '../../lib/auth';

export default function CreatorReviewPage() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('content');
  const [queue, setQueue] = useState({ pending: 0, decisions: [] });
  const [teamCounts, setTeamCounts] = useState({ deliverables: 0, releases: 0 });

  useEffect(() => {
    setUser(getUser());
  }, []);

  const handleStats = useCallback(stats => setQueue(stats), []);
  const teamTotal = teamCounts.deliverables + teamCounts.releases;

  return (
    <AppShell>
      <Page className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-[26px]">
            Approvals
          </h1>

          {/* Clean segmented switch — eliminates stacked duplicate sections */}
          <div
            role="tablist"
            aria-label="Approval queues"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
          >
            {[
              { id: 'content', label: 'Content', count: queue.pending, icon: ShieldCheck },
              { id: 'team', label: 'Team', count: teamTotal, icon: PackageCheck }
            ].map(option => {
              const active = tab === option.id;
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(option.id)}
                  className={`focus-ring inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--text)] text-[#ffffff]'
                      : 'text-[var(--text-2)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{option.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-[#ffffff]'
                        : 'bg-[var(--surface2)] text-[var(--muted)]'
                    }`}
                  >
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Compact summary pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { label: 'Pending Review', value: queue.pending, dot: 'bg-[var(--accent)]' },
            { label: 'Team Submissions', value: teamCounts.deliverables, dot: 'bg-[var(--ochre)]' },
            { label: 'Releases Held', value: teamCounts.releases, dot: 'bg-[var(--text)]' }
          ].map(pill => (
            <span
              key={pill.label}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5"
            >
              <span aria-hidden className={`h-2 w-2 rounded-full ${pill.dot}`} />
              <span className="text-xs font-medium text-[var(--text-2)]">{pill.label}</span>
              <span className="text-sm font-bold tabular-nums text-[var(--text)]">{pill.value}</span>
            </span>
          ))}
        </div>

        {/* Keep both mounted with hidden toggle so live counts stay synced */}
        <div className={tab === 'content' ? 'block' : 'hidden'}>
          <ApprovalQueue user={user} onStats={handleStats} />
        </div>
        <div className={tab === 'team' ? 'block' : 'hidden'}>
          <TeamReviewQueue onCounts={setTeamCounts} />
        </div>
      </Page>
    </AppShell>
  );
}
