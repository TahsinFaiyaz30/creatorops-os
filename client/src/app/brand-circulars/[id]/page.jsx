'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import AppShell from '../../../components/layout/AppShell';
import CircularApplicationForm from '../../../components/circulars/CircularApplicationForm';
import ApplicationReviewPanel from '../../../components/circulars/ApplicationReviewPanel';
import { api } from '../../../lib/api';
import { getUser } from '../../../lib/auth';
import { formatPlatform } from '../../../lib/platforms';
import { isBrandRep } from '../../../lib/roles';

export default function BrandCircularDetailPage() {
  const params = useParams();
  const [user, setUser] = useState(null);
  const [circular, setCircular] = useState(null);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState('');
  /* Bumping this remounts the form so it re-reads eligibility after a submit. */
  const [applicationVersion, setApplicationVersion] = useState(0);

  const load = async () => {
    const circularPayload = await api.get(`/api/brand-circulars/${params.id}`);
    setCircular(circularPayload.data.circular);
    const currentUser = getUser();
    if (isBrandRep(currentUser)) {
      const appPayload = await api.get(`/api/brand-circulars/${params.id}/applications`);
      setApplications(appPayload.data.applications || []);
    }
  };

  useEffect(() => {
    setUser(getUser());
    load().catch(err => setMessage(err.message));
  }, [params.id]);

  const transition = async action => {
    setBusy(action);
    try {
      const payload = await api.post(`/api/brand-circulars/${params.id}/${action}`, {});
      setCircular(payload.data.circular);
      setMessage(`Circular ${action} complete.`);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy('');
    }
  };

  const apply = async body => {
    setBusy('apply');
    try {
      await api.post(`/api/brand-circulars/${params.id}/apply`, body);
      setMessage('Application submitted with your two posts and the generated platform means.');
      setApplicationVersion(version => version + 1);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy('');
    }
  };

  if (!circular) {
    return <AppShell><div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text)]">Loading circular...</div></AppShell>;
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <header className="space-y-3 border-b border-[var(--border)] pb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-[26px]">{circular.title}</h1>
            <span className="rounded-full border border-[var(--olive-line)] bg-[var(--olive-soft)] px-3 py-1 text-xs font-medium text-[var(--olive-fg)]">{circular.status}</span>
          </div>
          {circular.productDescription ? (
            <p className="max-w-3xl text-sm text-[var(--text-2)]">{circular.productDescription}</p>
          ) : null}
          <div className="flex flex-wrap gap-1.5">
            {(circular.platforms || []).map(platform => (
              <span key={platform} className="rounded-full border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-0.5 text-xs text-[var(--text-2)]">
                {formatPlatform(platform)}
              </span>
            ))}
          </div>
        </header>
        {message && <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)]">{message}</div>}
        <section className="grid gap-4 md:grid-cols-3">
          <Info label="Deadline" value={circular.deadline ? new Date(circular.deadline).toLocaleString() : 'n/a'} />
          <Info label="Budget" value={`${circular.budgetAmount || 0} ${circular.currency || 'USD'}`} />
          <Info label="Target" value={circular.targetAudience || 'n/a'} />
        </section>
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text)]">
          <h2 className="text-lg font-semibold text-[var(--text)]">Requirements</h2>
          <p className="mt-2">Objective: {circular.campaignObjective || 'n/a'}</p>
          <p className="mt-2">Eligibility: {circular.eligibilityRequirements || 'n/a'}</p>
          <p className="mt-2">Brand demands: {circular.brandDemands || 'n/a'}</p>
          <p className="mt-2">Judging criteria: {circular.judgingCriteria || 'n/a'}</p>
        </section>

        {isBrandRep(user) ? (
          <>
            <div className="flex flex-wrap gap-2">
              <button disabled={busy === 'publish'} onClick={() => transition('publish')} className="focus-ring rounded-xl bg-mint px-3 py-2 text-sm font-semibold text-[var(--accent-fg)]">Publish</button>
              <button disabled={busy === 'close'} onClick={() => transition('close')} className="focus-ring rounded-xl bg-gold px-3 py-2 text-sm font-semibold text-[var(--accent-fg)]">Close</button>
              <button disabled={busy === 'archive'} onClick={() => transition('archive')} className="focus-ring rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]">Archive</button>
            </div>
            <ApplicationReviewPanel applications={applications} onChanged={load} />
          </>
        ) : (
          <CircularApplicationForm
            key={applicationVersion}
            circularId={params.id}
            busy={busy === 'apply'}
            onSubmit={apply}
          />
        )}
      </div>
    </AppShell>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="mt-2 text-sm font-semibold text-[var(--text)]">{value}</div>
    </div>
  );
}
