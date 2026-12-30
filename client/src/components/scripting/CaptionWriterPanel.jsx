'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Copy, RadioTower, Send, Sparkles } from 'lucide-react';

import { Badge, Button, EmptyState, Skeleton, Surface, Textarea } from '../ds';
import { api } from '../../lib/api';
import { formatPlatform, getPlatformCaptionLimit } from '../../lib/platforms';
import { toast } from '../ui/toast';

export const COMPOSE_DRAFT_STORAGE_KEY = 'creatorops.composeDraft';

const TONES = ['Casual', 'Bold', 'Storytelling', 'Short & Punchy'];

const expandConnectionTargets = connections =>
  connections.flatMap(connection => {
    const base = {
      ...connection,
      platform: connection.platform,
      platformConnectionId: connection.platformConnectionId || connection._id,
      targetKey: `${connection.platformConnectionId || connection._id}:${connection.platform}`
    };
    const targets = [base];
    if (connection.platform === 'youtube') {
      targets.push({
        ...connection,
        platform: 'youtube_shorts',
        platformConnectionId: connection.platformConnectionId || connection._id,
        targetKey: `${connection.platformConnectionId || connection._id}:youtube_shorts`
      });
    }
    return targets;
  });

export default function CaptionWriterPanel() {
  const router = useRouter();
  const [connections, setConnections] = useState(null);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [baseCaption, setBaseCaption] = useState('');
  const [tone, setTone] = useState('Casual');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    api
      .get('/api/platform-connections')
      .then(payload => {
        const connected = expandConnectionTargets(
          (payload?.data?.connections || []).filter(c => c.status === 'connected')
        );
        setConnections(connected);
        setSelectedKeys(connected.map(c => c.targetKey));
      })
      .catch(() => setConnections([]));
  }, []);

  const selectedConnections = useMemo(
    () => (connections || []).filter(c => selectedKeys.includes(c.targetKey)),
    [connections, selectedKeys]
  );

  const toggleTarget = targetKey => {
    setSelectedKeys(prev =>
      prev.includes(targetKey) ? prev.filter(k => k !== targetKey) : [...prev, targetKey]
    );
  };

  const generate = async () => {
    if (!baseCaption.trim()) {
      toast.warning('Write a short idea first.');
      return;
    }
    if (!selectedConnections.length) {
      toast.warning('Pick at least one platform.');
      return;
    }

    setBusy(true);
    try {
      const payload = await api.post('/api/ai/customize-captions', {
        baseCaption: `${baseCaption.trim()} (Tone: ${tone})`,
        connectionTargets: selectedConnections.map(c => ({
          connectionId: c.platformConnectionId,
          platform: c.platform
        })),
        mediaAssetIds: []
      });
      setResults(payload?.data?.results || []);
      toast.success('Captions ready.');
    } catch (err) {
      toast.error(err.message || 'Could not generate captions.');
    } finally {
      setBusy(false);
    }
  };

  const sendToCompose = (singleResult = null) => {
    try {
      const payload = singleResult
        ? {
            baseCaption: singleResult.caption || baseCaption,
            captions: [singleResult],
            selectedTargetKeys: [`${singleResult.connectionId}:${singleResult.platform}`]
          }
        : {
            baseCaption,
            captions: results,
            selectedTargetKeys: selectedKeys
          };
      window.sessionStorage.setItem(COMPOSE_DRAFT_STORAGE_KEY, JSON.stringify(payload));
      router.push('/compose');
    } catch (_error) {
      router.push('/compose');
    }
  };

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text || '');
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1500);
    } catch (_error) {
      /* ignore */
    }
  };

  if (connections === null) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-44" />
      </div>
    );
  }

  if (connections.length === 0) {
    return (
      <EmptyState
        icon={RadioTower}
        title="No connected accounts"
        description="Connect a social account to tailor captions for each platform."
        action={
          <Button as={Link} href="/accounts" variant="primary" size="sm">
            Connect account
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Left: Simple brief + tone + platform selector */}
      <Surface pad="md" className="space-y-5 bg-[#ffffff] lg:col-span-5">
        <div className="space-y-2">
          <label htmlFor="caption-draft" className="text-sm font-semibold text-[var(--text)]">
            What is your post about?
          </label>
          <Textarea
            id="caption-draft"
            rows={4}
            value={baseCaption}
            onChange={e => setBaseCaption(e.target.value)}
            placeholder="e.g. Behind the scenes of my minimalist desk setup and pocket LED light…"
            className="bg-[var(--surface)]"
          />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-[var(--text-2)]">Tone</span>
          <div className="flex flex-wrap gap-1.5">
            {TONES.map(t => {
              const active = tone === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`focus-ring rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--text)] text-[#ffffff]'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-2)] hover:text-[var(--text)]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-[var(--text-2)]">Platforms</span>
          <div className="flex flex-wrap gap-1.5">
            {connections.map(conn => {
              const active = selectedKeys.includes(conn.targetKey);
              return (
                <button
                  key={conn.targetKey}
                  type="button"
                  onClick={() => toggleTarget(conn.targetKey)}
                  className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--accent-line)] bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[#ffffff] text-[var(--text-2)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {active ? <Check className="h-3 w-3 text-[var(--accent)]" /> : null}
                  <span>{formatPlatform(conn.platform)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={generate}
          loading={busy}
          disabled={!baseCaption.trim() || !selectedConnections.length}
          className="w-full"
        >
          <Sparkles className="h-4 w-4" />
          Write Captions
        </Button>
      </Surface>

      {/* Right: Clean tailored caption list */}
      <div className="space-y-3 lg:col-span-7">
        {results.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Tailored captions appear here"
            description="Write a quick idea on the left and click Write Captions."
          />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-2)]">
                {results.length} platform caption{results.length === 1 ? '' : 's'}
              </span>
              <Button size="sm" variant="primary" onClick={() => sendToCompose()}>
                <Send className="h-3.5 w-3.5" />
                Send All to Post
              </Button>
            </div>

            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[#ffffff]">
              {results.map((item, idx) => {
                const key = `${item.connectionId || idx}:${item.platform}`;
                const limit = getPlatformCaptionLimit(item.platform);
                const length = (item.caption || '').length;

                return (
                  <div key={key} className="space-y-2.5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone="olive">{formatPlatform(item.platform)}</Badge>
                        {limit ? (
                          <span className="text-[11px] tabular-nums text-[var(--muted)]">
                            {length} / {limit}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => copyText(key, item.caption)}
                        >
                          {copiedKey === key ? (
                            <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedKey === key ? 'Copied' : 'Copy'}
                        </Button>
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => sendToCompose(item)}
                        >
                          <Send className="h-3 w-3" />
                          Send to Post
                        </Button>
                      </div>
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text)]">
                      {item.caption}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
