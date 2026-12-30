'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  History,
  MessageSquareWarning,
  ShieldCheck,
  User as UserIcon,
  X
} from 'lucide-react';

import { Surface, Badge, Button, Notice, Textarea, EmptyState, Skeleton } from '../ds';
import { toast } from '../ui/toast';
import { api } from '../../lib/api';
import { formatPlatform } from '../../lib/platforms';
import SchedulePanel from '../schedule/SchedulePanel';

const PRESETS = {
  'request-changes': ['Make the hook stronger', 'Tighten the opening', 'Add a clearer CTA'],
  reject: ['Off brand voice', 'CTA is weak', 'Needs a different angle']
};

const STATUS_TONE = {
  approved: 'success',
  rejected: 'danger',
  changes_requested: 'warning',
  pending: 'neutral'
};

function ReviewCard({ approval, busy, onDecide }) {
  const variant = approval.variantId || {};
  const content = approval.contentItemId || {};
  const [feedbackAction, setFeedbackAction] = useState(null);
  const [comment, setComment] = useState('');

  const handleQuickApprove = () => {
    onDecide(approval, 'approve', 'Approved for publishing');
  };

  const handleSubmitFeedback = () => {
    if (!feedbackAction) return;
    const fallback = PRESETS[feedbackAction]?.[0] || '';
    onDecide(approval, feedbackAction, comment.trim() || fallback);
    setComment('');
    setFeedbackAction(null);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18 } }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border border-[var(--border)] bg-[#ffffff] p-5"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-tight text-[var(--text)]">
            {content.title || approval.targetTitle || 'Untitled content'}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted)]">
            <UserIcon className="h-3.5 w-3.5" />
            {approval.requestedBy?.name || approval.requestedBy?.email || 'Team member'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {variant.platform ? (
            <Badge tone="olive">{formatPlatform(variant.platform)}</Badge>
          ) : null}
          {variant.readinessScore ? (
            <Badge tone="neutral">{variant.readinessScore}% ready</Badge>
          ) : null}
        </div>
      </div>

      {/* Content preview — clean hierarchy, no nested box clutter */}
      <div className="mt-4 space-y-3 border-y border-[var(--border)] py-4">
        {variant.hook ? (
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--olive-fg)]">
              Hook
            </span>
            <p className="rounded-xl bg-[var(--olive-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)]">
              {variant.hook}
            </p>
          </div>
        ) : null}

        {variant.caption ? (
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Caption
            </span>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text)]">
              {variant.caption}
            </p>
          </div>
        ) : null}

        {variant.cta ? (
          <p className="text-xs text-[var(--text-2)]">
            <strong className="font-semibold text-[var(--text)]">CTA:</strong> {variant.cta}
          </p>
        ) : null}
      </div>

      {/* Primary 1-click Approve + Progressive disclosure for feedback */}
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="md"
            variant="primary"
            disabled={busy}
            loading={busy}
            onClick={handleQuickApprove}
          >
            <Check className="h-4 w-4" />
            Approve
          </Button>

          <Button
            size="md"
            variant={feedbackAction === 'request-changes' ? 'outline' : 'secondary'}
            disabled={busy}
            onClick={() =>
              setFeedbackAction(curr => (curr === 'request-changes' ? null : 'request-changes'))
            }
          >
            <MessageSquareWarning className="h-4 w-4" />
            Request Changes
          </Button>

          <Button
            size="md"
            variant="ghost"
            disabled={busy}
            onClick={() => setFeedbackAction(curr => (curr === 'reject' ? null : 'reject'))}
            className="text-danger hover:bg-danger/10 hover:text-danger"
          >
            <X className="h-4 w-4" />
            Reject
          </Button>
        </div>

        <AnimatePresence initial={false}>
          {feedbackAction ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {(PRESETS[feedbackAction] || []).map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setComment(preset)}
                      className="focus-ring rounded-full border border-[var(--border-strong)] bg-[#ffffff] px-3 py-1 text-xs font-medium text-[var(--text-2)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <Textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Add a quick note for the creator…"
                  aria-label="Review feedback"
                  className="min-h-[64px] bg-[#ffffff]"
                />

                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setFeedbackAction(null)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    variant={feedbackAction === 'reject' ? 'danger' : 'primary'}
                    disabled={busy}
                    onClick={handleSubmitFeedback}
                  >
                    {feedbackAction === 'reject' ? 'Confirm Reject' : 'Send Feedback'}
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

export default function ApprovalQueue({ user, onStats }) {
  const [approvals, setApprovals] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [message, setMessage] = useState('');
  const [forbidden, setForbidden] = useState(false);
  const [busyId, setBusyId] = useState('');

  const load = async () => {
    setMessage('');
    try {
      const payload = await api.get('/api/approvals/pending');
      setApprovals(
        (payload.data.approvals || []).filter(
          approval =>
            approval.variantId && (approval.subjectType || 'PlatformVariant') === 'PlatformVariant'
        )
      );
      setForbidden(false);
    } catch (err) {
      setApprovals([]);
      if (err.status === 403) {
        setForbidden(true);
        setMessage('Your current role does not have approval permissions.');
      } else {
        toast.error(err.message);
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    onStats?.({ pending: approvals?.length ?? 0, decisions });
  }, [approvals, decisions, onStats]);

  const decide = async (approval, action, comment) => {
    setBusyId(approval._id);
    setMessage('');
    try {
      const payload = await api.post(`/api/approvals/${approval._id}/${action}`, { comment });
      setApprovals(current => (current || []).filter(item => item._id !== approval._id));
      setDecisions(current => [payload.data, ...current]);
      toast.success(
        action === 'approve'
          ? 'Approved.'
          : action === 'reject'
            ? 'Rejected.'
            : 'Changes requested.'
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-4">
      {message && forbidden ? <Notice tone="warning">{message}</Notice> : null}

      {!approvals ? (
        <div className="space-y-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : approvals.length === 0 && !forbidden ? (
        <EmptyState
          icon={ShieldCheck}
          title="All caught up"
          description="No content is waiting for your approval right now."
        />
      ) : (
        <AnimatePresence mode="popLayout">
          {approvals.map(approval => (
            <ReviewCard
              key={approval._id}
              approval={approval}
              busy={busyId === approval._id}
              onDecide={decide}
            />
          ))}
        </AnimatePresence>
      )}

      {decisions.length > 0 ? (
        <div className="space-y-2 pt-2">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-2)]">
            <History className="h-3.5 w-3.5" />
            Decided this session ({decisions.length})
          </h3>
          {decisions.map((decision, idx) => (
            <Surface key={decision?.approval?._id || idx} pad="sm" className="space-y-2 bg-[#ffffff]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text)]">
                  {decision.approval?.targetTitle || formatPlatform(decision.variant?.platform || '') || 'Item'}
                </span>
                <Badge tone={STATUS_TONE[decision.approval?.status] || 'neutral'}>
                  {(decision.approval?.status || '').replace(/_/g, ' ')}
                </Badge>
              </div>
              {decision.approval?.comment ? (
                <p className="text-xs text-[var(--text-2)]">“{decision.approval.comment}”</p>
              ) : null}
              {decision.variant ? (
                <SchedulePanel variant={decision.variant} user={user} onDone={load} />
              ) : null}
            </Surface>
          ))}
        </div>
      ) : null}
    </div>
  );
}
