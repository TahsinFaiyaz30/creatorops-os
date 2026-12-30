'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FileText, Sparkles } from 'lucide-react';

import AppShell from '../../components/layout/AppShell';
import ScriptChatPanel from '../../components/scripting/ScriptChatPanel';
import CaptionWriterPanel from '../../components/scripting/CaptionWriterPanel';
import { Button, Page } from '../../components/ds';

export default function ScriptingPage() {
  const [tab, setTab] = useState('scripts');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'captions') setTab('captions');
  }, []);

  return (
    <AppShell>
      <Page className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-[26px]">
            AI Writer
          </h1>

          {/* Centered mode switch */}
          <div
            role="tablist"
            aria-label="Writer mode"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
          >
            {[
              { id: 'scripts', label: 'Scripts', icon: FileText },
              { id: 'captions', label: 'Captions', icon: Sparkles }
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
                  {option.label}
                </button>
              );
            })}
          </div>

          <Button as={Link} href="/compose" variant="secondary" size="sm">
            Go to Composer
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </header>

        {tab === 'scripts' ? <ScriptChatPanel /> : <CaptionWriterPanel />}
      </Page>
    </AppShell>
  );
}
