'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Copy,
  FileText,
  FolderPlus,
  History,
  Plus,
  Send,
  Sparkles,
  X
} from 'lucide-react';

import { Badge, Button, EmptyState, Skeleton, Surface } from '../ds';
import { api } from '../../lib/api';
import { platformOptions, formatPlatform } from '../../lib/platforms';
import { useToastState } from '../ui/toast';

const SCRIPT_TYPES = [
  { value: 'reel script', label: 'Reel' },
  { value: 'YouTube Shorts script', label: 'YouTube Short' },
  { value: 'TikTok script', label: 'TikTok' },
  { value: 'long-form YouTube outline', label: 'YouTube Outline' },
  { value: 'product promo script', label: 'Product Promo' },
  { value: 'hook variations', label: 'Hook Ideas' },
  { value: 'voiceover script', label: 'Voiceover' }
];

const STARTERS = [
  { label: '5 viral hooks', text: 'Give me 5 scroll-stopping hooks for a 30-second behind-the-scenes video.' },
  { label: '45s product demo', text: 'Write a 45-second scene-by-scene product showcase script with a strong CTA.' },
  { label: 'Tighten pacing', text: 'Rewrite the last script with tighter pacing and shorter lines.' },
  { label: 'Adapt for Shorts', text: 'Adapt this script for YouTube Shorts under 40 seconds.' }
];

const relTime = d => {
  if (!d) return '';
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export default function ScriptChatPanel() {
  const router = useRouter();
  const [conversation, setConversation] = useState(null);
  const [history, setHistory] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [message, setMessage] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [scriptType, setScriptType] = useState('reel script');
  const [campaignId, setCampaignId] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [, setNotice] = useToastState('success');
  const [, setError] = useToastState('danger');
  const scrollRef = useRef(null);

  const loadSideData = async () => {
    const [h, c] = await Promise.allSettled([
      api.get('/api/scripts'),
      api.get('/api/campaigns')
    ]);
    setHistory(h.status === 'fulfilled' ? h.value?.data?.conversations || [] : []);
    if (c.status === 'fulfilled') setCampaigns(c.value?.data?.campaigns || []);
  };

  useEffect(() => {
    loadSideData();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages?.length, busy]);

  const send = async override => {
    const text = (override ?? message).trim();
    if (!text) return;
    setBusy(true);
    setError('');
    try {
      const payload = await api.post('/api/ai/script', {
        conversationId: conversation?._id,
        message: text,
        platform,
        scriptType,
        campaignId: campaignId || undefined
      });
      setConversation(payload.data.conversation);
      setMessage('');
      loadSideData();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const openThread = async id => {
    setBusy(true);
    setShowHistory(false);
    try {
      const payload = await api.get(`/api/scripts/${id}`);
      const c = payload?.data?.conversation;
      if (c) {
        setConversation(c);
        if (c.platform) setPlatform(c.platform);
        if (c.scriptType) setScriptType(c.scriptType);
        if (c.campaignId) setCampaignId(c.campaignId);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveToCampaign = async () => {
    if (!conversation?._id || !campaignId) return;
    setBusy(true);
    try {
      await api.post(`/api/scripts/${conversation._id}/convert-to-content`, { campaignId });
      setNotice('Saved to campaign.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const startFresh = () => {
    setConversation(null);
    setMessage('');
    setShowHistory(false);
  };

  const finalScript = conversation?.finalScript || {};
  const messages = conversation?.messages || [];
  const scenes = useMemo(
    () => finalScript.sceneBreakdown || finalScript.scenes || [],
    [finalScript]
  );

  const scriptPlainText = () =>
    [
      finalScript.hook,
      finalScript.voiceover || finalScript.dialogue,
      finalScript.cta
    ]
      .filter(Boolean)
      .join('\n\n') ||
    finalScript.title ||
    '';

  const copyScript = async () => {
    try {
      await navigator.clipboard.writeText(scriptPlainText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (_error) {
      /* ignore */
    }
  };

  const sendToPost = () => {
    try {
      window.sessionStorage.setItem(
        'creatorops.composeDraft',
        JSON.stringify({ baseCaption: scriptPlainText() })
      );
    } catch (_error) {
      /* ignore */
    }
    router.push('/compose');
  };

  return (
    <div className="space-y-4">
      {/* Compact top controls bar — progressive disclosure for history */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Platform"
            value={platform}
            onChange={e => setPlatform(e.target.value)}
            className="focus-ring rounded-full border border-[var(--border-strong)] bg-[#ffffff] px-3.5 py-1.5 text-xs font-medium text-[var(--text)]"
          >
            {platformOptions.map(p => (
              <option key={p} value={p}>{formatPlatform(p)}</option>
            ))}
          </select>

          <select
            aria-label="Script format"
            value={scriptType}
            onChange={e => setScriptType(e.target.value)}
            className="focus-ring rounded-full border border-[var(--border-strong)] bg-[#ffffff] px-3.5 py-1.5 text-xs font-medium text-[var(--text)]"
          >
            {SCRIPT_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={showHistory ? 'outline' : 'secondary'}
            onClick={() => setShowHistory(v => !v)}
          >
            <History className="h-3.5 w-3.5" />
            History{history?.length ? ` (${history.length})` : ''}
          </Button>
          <Button size="sm" variant="ghost" onClick={startFresh}>
            <Plus className="h-3.5 w-3.5" />
            New
          </Button>
        </div>
      </div>

      {/* Collapsible history drawer */}
      <AnimatePresence initial={false}>
        {showHistory ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <Surface pad="sm" className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text)]">Recent Scripts</span>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  aria-label="Close history"
                  className="rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--surface2)] hover:text-[var(--text)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {!history ? (
                <Skeleton className="h-12" />
              ) : history.length === 0 ? (
                <p className="py-2 text-xs text-[var(--muted)]">No saved scripts yet.</p>
              ) : (
                <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {history.slice(0, 9).map(c => {
                    const active = c._id === conversation?._id;
                    return (
                      <button
                        key={c._id}
                        type="button"
                        onClick={() => openThread(c._id)}
                        className={`focus-ring rounded-xl border px-3 py-2 text-left transition-colors ${
                          active
                            ? 'border-[var(--accent-line)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[#ffffff] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <p className="truncate text-xs font-semibold text-[var(--text)]">
                          {c.title || c.finalScript?.title || 'Untitled script'}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--muted)]">
                          <Clock className="h-3 w-3" />
                          {relTime(c.updatedAt || c.createdAt)}
                          {c.platform ? ` · ${formatPlatform(c.platform)}` : ''}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </Surface>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Main 2-column focused studio: Chat on left, Clean Script Sheet on right */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Conversation column */}
        <Surface pad="none" className="flex flex-col overflow-hidden bg-[#ffffff] lg:col-span-7">
          <div
            ref={scrollRef}
            className="min-h-[380px] max-h-[540px] flex-1 space-y-4 overflow-y-auto p-5"
          >
            {messages.length === 0 && !busy ? (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-5 text-center">
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[var(--text)]">
                    What are you filming?
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    Describe your idea or tap a quick starter below.
                  </p>
                </div>

                <div className="flex max-w-md flex-wrap justify-center gap-2">
                  {STARTERS.map(s => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => send(s.text)}
                      disabled={busy}
                      className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    >
                      <Sparkles className="h-3 w-3 text-[var(--accent)]" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((m, i) => {
                  const isUser = m.role !== 'assistant';
                  return (
                    <div
                      key={`${m.role}-${i}`}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          isUser
                            ? 'bg-[var(--text)] text-[#ffffff]'
                            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{m.content}</p>
                      </div>
                    </div>
                  );
                })}
                {busy ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-line)] bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[#006b5f]">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    Writing…
                  </div>
                ) : null}
              </>
            )}
          </div>

          {/* Clean prompt input */}
          <div className="border-t border-[var(--border)] bg-[var(--surface)] p-3">
            <div className="flex items-end gap-2">
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={2}
                placeholder="Write a 30s hook about… (Enter to send)"
                className="focus-ring max-h-36 min-h-[48px] flex-1 resize-none rounded-xl border border-[var(--border-strong)] bg-[#ffffff] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder-[var(--muted)]"
              />
              <Button
                variant="primary"
                size="lg"
                onClick={() => send()}
                disabled={busy || !message.trim()}
                className="h-[48px] shrink-0 px-5"
              >
                <Send className="h-4 w-4" />
                Write
              </Button>
            </div>
          </div>
        </Surface>

        {/* Right column: Clean Script Output Sheet */}
        <div className="lg:col-span-5">
          {finalScript.title ? (
            <Surface pad="md" className="space-y-4 bg-[#ffffff]">
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold leading-snug text-[var(--text)]">
                    {finalScript.title}
                  </h3>
                  {finalScript.estimatedDuration ? (
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {finalScript.estimatedDuration} · {formatPlatform(platform)}
                    </p>
                  ) : null}
                </div>
                <Button size="xs" variant="ghost" onClick={copyScript}>
                  {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>

              {finalScript.hook ? (
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--olive-fg)]">
                    Hook
                  </span>
                  <p className="rounded-xl bg-[var(--olive-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)]">
                    {finalScript.hook}
                  </p>
                </div>
              ) : null}

              {finalScript.voiceover || finalScript.dialogue ? (
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Script
                  </span>
                  <p className="whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm leading-relaxed text-[var(--text)]">
                    {finalScript.voiceover || finalScript.dialogue}
                  </p>
                </div>
              ) : null}

              {scenes.length > 0 ? (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Scenes
                  </span>
                  <ol className="space-y-1.5">
                    {scenes.map((scene, i) => {
                      const isStr = typeof scene === 'string';
                      const label = isStr
                        ? null
                        : scene.label || (scene.sceneNumber ? `Scene ${scene.sceneNumber}` : null);
                      const body = isStr
                        ? scene
                        : scene.description || scene.visualDescription || scene.dialogue || '';
                      return (
                        <li
                          key={i}
                          className="flex gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs leading-relaxed text-[var(--text-2)]"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[#006b5f]">
                            {i + 1}
                          </span>
                          <span className="min-w-0">
                            {label ? <strong className="text-[var(--text)]">{label}: </strong> : null}
                            {body}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : null}

              {finalScript.cta ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-[var(--muted)]">CTA</span>
                  <span className="text-xs font-medium text-[var(--text)]">{finalScript.cta}</span>
                </div>
              ) : null}

              {/* Primary handoff + optional campaign save */}
              <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
                <Button variant="primary" size="lg" onClick={sendToPost} className="w-full">
                  <Send className="h-4 w-4" />
                  Send to Post
                </Button>

                {campaigns.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Save to campaign"
                      value={campaignId}
                      onChange={e => setCampaignId(e.target.value)}
                      className="focus-ring min-w-0 flex-1 rounded-lg border border-[var(--border-strong)] bg-[#ffffff] px-2.5 py-2 text-xs text-[var(--text)]"
                    >
                      <option value="">Save to a campaign…</option>
                      {campaigns.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={saveToCampaign}
                      disabled={busy || !campaignId}
                    >
                      <FolderPlus className="h-3.5 w-3.5" />
                      Save
                    </Button>
                  </div>
                ) : null}
              </div>
            </Surface>
          ) : (
            <EmptyState
              icon={FileText}
              title="Your script appears here"
              description="Once generated, you can copy it or send it straight into Create Post."
            />
          )}
        </div>
      </div>
    </div>
  );
}
