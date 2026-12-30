'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '../../components/layout/AppShell';
import { Badge, Button, EmptyState, Page, PageHeader, Surface } from '../../components/ds';
import { api } from '../../lib/api';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/api/applications')
      .then(payload => setApplications(payload.data.applications || []))
      .catch(err => setMessage(err.message));
  }, []);

  return (
    <AppShell>
      <Page>
        <PageHeader
          title="Applications"
          actions={
            <Button as={Link} href="/brand-circulars" variant="primary" size="md">
              Opportunities
            </Button>
          }
        />

        {message ? (
          <Surface pad="sm" className="text-sm text-[var(--text)]">{message}</Surface>
        ) : null}

        {applications.length === 0 ? (
          <EmptyState title="No applications yet" />
        ) : (
          <Surface pad="none" className="divide-y divide-[var(--border)] overflow-hidden">
            {applications.map(application => (
              <div key={application._id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--text)]">
                    {application.circularId?.title || 'Opportunity'}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {application.creatorId?.name || 'Creator'}
                    {application.creatorId?.email ? ` · ${application.creatorId.email}` : ''}
                  </p>
                  {application.message || application.reviewComment ? (
                    <p className="mt-2 text-xs text-[var(--text-2)]">
                      {application.message || application.reviewComment}
                    </p>
                  ) : null}
                </div>
                <Badge tone="olive">{application.status}</Badge>
              </div>
            ))}
          </Surface>
        )}
      </Page>
    </AppShell>
  );
}
