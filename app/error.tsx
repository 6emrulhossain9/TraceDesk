'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui-primitives';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('TraceDeck error boundary:', error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--td-bg)] px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-semibold text-[var(--td-ink)]">
          Something interrupted this view
        </h1>
        <p className="mt-2 text-sm text-[var(--td-ink-muted)]">
          Your saved records remain intact. Try refreshing this view to recover.
        </p>
        <div className="mt-6">
          <Button variant="primary" onClick={reset}>
            Try again
          </Button>
        </div>
      </div>
    </main>
  );
}
