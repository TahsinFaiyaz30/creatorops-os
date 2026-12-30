'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus } from 'lucide-react';

import { AuthSplitShell } from '../../components/auth/auth-split-shell';
import { Field } from '../../components/auth/auth-shell';
import { AnimatedButton } from '../../components/ui/AnimatedButton';
import { api } from '../../lib/api';
import { saveSession } from '../../lib/auth';
import { ROLES, homePathForUser } from '../../lib/roles';

const ROLE_CHOICES = [
  {
    value: ROLES.CONTENT_CREATOR,
    title: 'Content Creator',
    blurb: 'Scripting, campaigns, publishing, and insights.'
  },
  {
    value: ROLES.BRAND_REP,
    title: 'Brand Manager',
    blurb: 'Opportunities, creator applications, and brand voice.'
  }
];

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(ROLES.CONTENT_CREATOR);
  const [busy, setBusy] = useState(false);

  const doSignup = async event => {
    event.preventDefault();
    setBusy(true);
    const payload = await api.post('/api/auth/register', { name, email, role });
    saveSession(payload);
    router.push(homePathForUser(payload.user));
  };

  return (
    <AuthSplitShell
      title="Create your account"
      subtitle="Pick a role and jump straight in — no email or password needed."
      footer={
        <p className="mt-4 text-center text-[13px] text-[var(--muted)]">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={doSignup} className="mt-4 space-y-3">
        <Field
          id="signup-name"
          label="Name (optional)"
          type="text"
          placeholder="Your name"
          value={name}
          onChange={event => setName(event.target.value)}
        />

        <Field
          id="signup-email"
          label="Email (optional)"
          type="text"
          placeholder="Optional"
          value={email}
          onChange={event => setEmail(event.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[var(--muted)]">Role</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ROLE_CHOICES.map(choice => {
              const active = role === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => setRole(choice.value)}
                  aria-pressed={active}
                  className={`focus-ring rounded-xl border p-2.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--olive-line)] bg-[var(--olive-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface2)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="block text-sm font-semibold text-[var(--text)]">{choice.title}</span>
                  <span className="mt-1 block text-[11px] leading-snug text-[var(--muted)]">{choice.blurb}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatedButton
          id="signup-submit"
          type="submit"
          variant="primary"
          size="lg"
          loading={busy}
          className="w-full rounded-full"
        >
          <UserPlus size={15} />
          Continue
        </AnimatedButton>
      </form>
    </AuthSplitShell>
  );
}
