'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { useWorkspace } from '@/components/workspace-provider';
import { Button } from '@/components/ui-primitives';

export default function LoginPage() {
  const router = useRouter();
  const { mode, signIn, enterSandbox } = useWorkspace();

  useEffect(() => {
    if (mode === 'cloud') {
      router.replace('/dashboard');
    }
  }, [mode, router]);

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--td-bg)]">
      <div className="lg:col-span-5 flex flex-col justify-between p-8 sm:p-12 lg:p-16 bg-[var(--td-surface)] border-r border-[var(--td-border)]">
        <Link href="/" className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[var(--td-ink)]">
          <Shield className="w-4 h-4 text-[var(--td-primary)]" />
          TraceDeck
        </Link>

        <div className="max-w-sm w-full my-12">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--td-ink)]">
            Sign in to your workspace
          </h1>
          <p className="mt-2 text-sm text-[var(--td-ink-muted)] leading-relaxed">
            Use Google Sign-In for private PostgreSQL persistence across sessions and devices, or launch the local template sandbox to explore every workflow immediately.
          </p>

          <div className="mt-8 space-y-3">
            <Button
              variant="primary"
              className="w-full"
              onClick={async () => {
                const ok = await signIn();
                if (ok) router.push('/dashboard');
              }}
            >
              Continue with Google
            </Button>

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => {
                enterSandbox(true, 'soc-analyst');
                router.push('/dashboard');
              }}
            >
              Open Template Preview Sandbox
            </Button>
          </div>

          <p className="mt-6 text-xs text-[var(--td-ink-subtle)] leading-relaxed">
            Google Sign-In is enabled by default. Email/password authentication can be enabled directly in your Firebase Console if needed.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--td-ink-muted)]">
          <span>New here?</span>
          <Link href="/register" className="text-[var(--td-primary)] font-medium hover:underline">
            Create workspace & onboarding
          </Link>
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-7 relative overflow-hidden">
        <img
          src="/images/hero-workbench.jpg"
          alt="TraceDeck minimalist cybersecurity desk"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-14">
          <div className="max-w-lg text-white">
            <p className="font-display text-2xl font-medium leading-snug">
              “Don&apos;t just learn skills. Build evidence that proves you have them.”
            </p>
            <p className="mt-2 text-sm text-white/80">
              Skills · Cyber Labs · Knowledge Base · Portfolio · Career Tracker
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
