import Link from 'next/link';
import { Button } from '@/components/ui-primitives';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--td-bg)] px-6">
      <div className="max-w-md text-center">
        <p className="font-mono-data text-sm text-[var(--td-ink-subtle)]">404</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--td-ink)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--td-ink-muted)]">
          The workspace route you requested does not exist or may have been moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link href="/dashboard">
            <Button variant="primary">Open Command Center</Button>
          </Link>
          <Link href="/">
            <Button variant="secondary">Return Home</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
