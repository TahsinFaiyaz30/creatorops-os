'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../../../components/layout/AppShell';
import BrandCircularForm from '../../../components/circulars/BrandCircularForm';
import { api } from '../../../lib/api';

export default function CreateBrandCircularPage() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async form => {
    setBusy(true);
    setMessage('');
    try {
      const payload = await api.post('/api/brand-circulars', form);
      router.push(`/brand-circulars/${payload.data.circular._id}`);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1600px] space-y-6">
        <header className="flex items-center justify-between gap-4 pb-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-[26px]">
            New Opportunity
          </h1>
        </header>
        {message && <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]">{message}</div>}
        <BrandCircularForm onSubmit={submit} busy={busy} />
      </div>
    </AppShell>
  );
}
