'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { useWorkspace } from '@/components/workspace-provider';
import { Button } from '@/components/ui-primitives';

export default function RegisterPage() {
  const router = useRouter();
  const { signIn, enterSandbox } = useWorkspace();

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[var(--td-bg)] td-drafting-grid">
      <div className="w-full max-w-md rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] p-8">
        <Link href="/" className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[var(--td-ink)] mb-6">
          <Shield className="w-4 h-4 text-[var(--td-primary)]" />
          TraceDeck
        </Link>
        <h1 className="font-display text-2xl font-semibold text-[var(--td-ink)]">
          Set up your personal OS
        </h1>
        <p className="mt-2 text-sm text-[var(--td-ink-muted)] leading-relaxed">
          Your account provisions private relational storage for skills, roadmaps, labs, notes, projects, and career applications.
        </p>

        <div className="mt-6 space-y-3">
          <Button
            variant="primary"
            className="w-full"
            onClick={async () => {
              const ok = await signIn();
              if (ok) router.push('/onboarding');
            }}
          >
            Create account with Google
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              enterSandbox(false);
              router.push('/onboarding');
            }}
          >
            Start onboarding in local sandbox
          </Button>
        </div>

        <p className="mt-6 text-xs text-center text-[var(--td-ink-muted)]">
          Already have an account?{' '}
          <Link href="/login" className="text-[var(--td-primary)] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
