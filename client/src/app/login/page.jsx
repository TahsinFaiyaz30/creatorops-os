'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn } from 'lucide-react';

import { AuthShell, Field } from '../../components/auth/auth-shell';
import { AnimatedButton } from '../../components/ui/AnimatedButton';
import { api } from '../../lib/api';
import { saveSession } from '../../lib/auth';
import { homePathForUser } from '../../lib/roles';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    const payload = await api.post('/api/auth/login', { email, password });
    saveSession(payload);
    router.push(homePathForUser(payload.user));
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Click Sign in to enter your workspace — no email or password needed."
      footer={
        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          New here?{' '}
          <Link href="/signup" className="font-semibold text-[var(--accent)] hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field
          id="login-email"
          label="Email (optional)"
          type="text"
          placeholder="Optional — leave blank to enter"
          value={email}
          onChange={event => setEmail(event.target.value)}
        />

        <Field
          id="login-password"
          label="Password (optional)"
          type="password"
          placeholder="Optional"
          value={password}
          onChange={event => setPassword(event.target.value)}
        />

        <AnimatedButton
          id="login-submit"
          type="submit"
          variant="primary"
          size="lg"
          loading={busy}
          className="w-full rounded-full"
        >
          <LogIn size={15} />
          Sign in
        </AnimatedButton>
      </form>
    </AuthShell>
  );
}
