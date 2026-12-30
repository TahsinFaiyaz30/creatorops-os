'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, GitBranch, Plus, X } from 'lucide-react';

import AppShell from '../../components/layout/AppShell';
import CampaignForm from '../../components/campaign/CampaignForm';
import {
  Badge,
  Button,
  EmptyState,
  Page,
  Skeleton
} from '../../components/ds';
import { api } from '../../lib/api';
import { formatPlatform } from '../../lib/platforms';
import { useToastState } from '../../components/ui/toast';

const STATUS_TONE = {
  active: 'success',
  live: 'success',
  draft: 'neutral',
  paused: 'warning',
  archived: 'neutral',
  completed: 'olive'
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState(null);
  const [summaries, setSummaries] = useState({});
  const [filter, setFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [, setError] = useToastState('danger');
  const [, setNotice] = useToastState('success');

  const load = async () => {
    try {
      const payload = await api.get('/api/campaigns');
      const list = payload?.data?.campaigns || [];
      setCampaigns(list);

      const ids = list.map(c => c._id || c.id);
      const summaryResults = await Promise.allSettled(
        ids.map(id => api.get(`/api/campaigns/${id}/publish-summary`))
      );

      const map = {};
      ids.forEach((id, i) => {
        if (summaryResults[i].status === 'fulfilled') {
          const d = summaryResults[i].value?.data;
          map[id] = d?.summary || d || null;
        }
      });
      setSummaries(map);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async form => {
    try {
      await api.post('/api/campaigns', form);
      setNotice('Campaign created.');
      await load();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const stats = useMemo(() => {
    if (!campaigns) return null;
    const roll = Object.values(summaries);
    return {
      total: campaigns.length,
      active: campaigns.filter(c => ['active', 'live'].includes(c.status)).length,
      draft: campaigns.filter(c => c.status === 'draft').length,
      published: roll.reduce((s, r) => s + (r?.published || 0), 0),
      queued: roll.reduce((s, r) => s + (r?.queued || 0), 0)
    };
  }, [campaigns, summaries]);

  const visibleCampaigns = useMemo(() => {
    if (!campaigns) return null;
    if (filter === 'all') return campaigns;
    if (filter === 'active') return campaigns.filter(c => ['active', 'live'].includes(c.status));
    return campaigns.filter(c => c.status === filter);
  }, [campaigns, filter]);

  return (
    <AppShell>
      <Page className="mx-auto max-w-4xl space-y-7">
        {/* Centered Header + Primary Action in the visual center */}
        <div className="flex flex-col items-center gap-4 pt-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            Campaigns
          </h1>

          <Button
            variant="primary"
            size="lg"
            onClick={() => setShowCreate(v => !v)}
            className="min-w-[200px] rounded-full px-6"
          >
            {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showCreate ? 'Close Form' : 'New Campaign'}
          </Button>

          {stats ? (
            <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-xs text-[var(--text-2)]">
              <span>
                <strong className="font-semibold text-[var(--text)]">{stats.total}</strong> total
              </span>
              <span aria-hidden className="text-[var(--border-strong)]">·</span>
              <span>
                <strong className="font-semibold text-[var(--text)]">{stats.queued}</strong> queued
              </span>
              <span aria-hidden className="text-[var(--border-strong)]">·</span>
              <span>
                <strong className="font-semibold text-[var(--text)]">{stats.published}</strong> published
              </span>
            </div>
          ) : null}
        </div>

        {/* Inline New Campaign form right below the centered button */}
        <AnimatePresence initial={false}>
          {showCreate ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <CampaignForm onCreate={create} onCancel={() => setShowCreate(false)} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Centered filter tabs */}
        {stats ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { id: 'all', label: 'All', count: stats.total },
              { id: 'active', label: 'Active', count: stats.active },
              { id: 'draft', label: 'Drafts', count: stats.draft }
            ].map(tab => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`focus-ring inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--text)] text-[#ffffff]'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`tabular-nums text-[11px] ${active ? 'opacity-80' : 'text-[var(--muted)]'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Clean, spacious campaign rows */}
        {!visibleCampaigns ? (
          <div className="space-y-2.5">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : visibleCampaigns.length === 0 ? (
          <EmptyState icon={GitBranch} title="No campaigns yet" />
        ) : (
          <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {visibleCampaigns.map(campaign => {
              const id = campaign._id || campaign.id;
              const platforms = (campaign.platforms || []).map(formatPlatform).join(' · ');
              return (
                <li key={id}>
                  <Link
                    href={`/campaigns/${id}`}
                    className="focus-ring group flex items-center justify-between gap-4 px-3 py-4 transition-colors hover:bg-[var(--surface)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5">
                        <p className="truncate text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                          {campaign.name}
                        </p>
                        <Badge tone={STATUS_TONE[campaign.status] || 'neutral'}>
                          {campaign.status || 'draft'}
                        </Badge>
                      </div>
                      <p className="mt-1 truncate text-xs text-[var(--text-2)]">
                        {campaign.goal || 'No goal set'}
                      </p>
                      {platforms ? (
                        <p className="mt-1 truncate text-[11px] text-[var(--muted)]">
                          {platforms}
                        </p>
                      ) : null}
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text)]" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Page>
    </AppShell>
  );
}
