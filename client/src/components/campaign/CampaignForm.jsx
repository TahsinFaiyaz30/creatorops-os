'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';

import { Button, Field, Input, Surface, Textarea } from '../ds';
import { useToastState } from '../ui/toast';
import { platformOptions, formatPlatform } from '../../lib/platforms';

const emptyForm = () => ({
  name: '',
  goal: '',
  targetAudience: '',
  platforms: ['youtube', 'instagram', 'tiktok']
});

export default function CampaignForm({ onCreate, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [, setError] = useToastState('danger');

  const set = (key, value) => setForm(c => ({ ...c, [key]: value }));

  const togglePlatform = platform =>
    setForm(c => ({
      ...c,
      platforms: c.platforms.includes(platform)
        ? c.platforms.filter(p => p !== platform)
        : [...c.platforms, platform]
    }));

  const allSelected = form.platforms.length === platformOptions.length;
  const canSubmit = Boolean(form.name.trim()) && form.platforms.length > 0 && !busy;

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onCreate(form);
      setForm(emptyForm());
      onCancel?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Surface as="form" onSubmit={submit} pad="md" className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Campaign name" htmlFor="cf-name">
          <Input
            id="cf-name"
            required
            maxLength={80}
            placeholder="e.g. Summer Gear Launch"
            value={form.name}
            onChange={e => set('name', e.target.value)}
          />
        </Field>

        <Field label="Target audience" htmlFor="cf-audience">
          <Input
            id="cf-audience"
            maxLength={140}
            placeholder="e.g. Solo filmmakers & editors"
            value={form.targetAudience}
            onChange={e => set('targetAudience', e.target.value)}
          />
        </Field>
      </div>

      <Field label="Goal" htmlFor="cf-goal">
        <Textarea
          id="cf-goal"
          rows={2}
          maxLength={180}
          placeholder="What should this campaign achieve?"
          value={form.goal}
          onChange={e => set('goal', e.target.value)}
          className="min-h-[68px]"
        />
      </Field>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--text-2)]">
            Platforms ({form.platforms.length})
          </span>
          <button
            type="button"
            onClick={() => set('platforms', allSelected ? [] : [...platformOptions])}
            className="text-xs font-medium text-[var(--accent)] hover:underline"
          >
            {allSelected ? 'Clear all' : 'Select all'}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {platformOptions.map(platform => {
            const selected = form.platforms.includes(platform);
            return (
              <button
                key={platform}
                type="button"
                onClick={() => togglePlatform(platform)}
                aria-pressed={selected}
                className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  selected
                    ? 'border-[var(--accent-line)] bg-[var(--accent-soft)] text-[var(--text)]'
                    : 'border-[var(--border)] bg-[#ffffff] text-[var(--text-2)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                }`}
              >
                {selected ? <Check className="h-3 w-3 text-[var(--accent)]" /> : null}
                <span>{formatPlatform(platform)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" variant="primary" size="md" disabled={!canSubmit} loading={busy}>
          <Plus className="h-4 w-4" />
          Create Campaign
        </Button>
      </div>
    </Surface>
  );
}
