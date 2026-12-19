'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, FieldLabel, Input, PageHeader, SegmentedControl } from '@/components/ui-primitives';

function FocusContent() {
  const { data, createRecord, pushToast } = useWorkspace();
  const [mode, setMode] = useState<'Focus' | 'Short Break' | 'Long Break'>('Focus');
  const [focusMins, setFocusMins] = useState(25);
  const [shortMins, setShortMins] = useState(5);
  const [longMins, setLongMins] = useState(15);
  const [label, setLabel] = useState('SOC Study Session');
  const [running, setRunning] = useState(false);

  const targetSeconds =
    (mode === 'Focus' ? focusMins : mode === 'Short Break' ? shortMins : longMins) * 60;
  const [secondsLeft, setSecondsLeft] = useState(targetSeconds);

  const handleModeChange = (next: 'Focus' | 'Short Break' | 'Long Break') => {
    setMode(next);
    setRunning(false);
    const mins = next === 'Focus' ? focusMins : next === 'Short Break' ? shortMins : longMins;
    setSecondsLeft(mins * 60);
  };

  const handleDurationChange = (
    kind: 'Focus' | 'Short Break' | 'Long Break',
    rawVal: string,
    fallback: number,
  ) => {
    const mins = Number(rawVal) || fallback;
    if (kind === 'Focus') setFocusMins(mins);
    if (kind === 'Short Break') setShortMins(mins);
    if (kind === 'Long Break') setLongMins(mins);
    if (mode === kind) {
      setRunning(false);
      setSecondsLeft(mins * 60);
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const mins = mode === 'Focus' ? focusMins : mode === 'Short Break' ? shortMins : longMins;
          void createRecord('focusSessions', {
            label: label.trim() || `${mode} session`,
            mode,
            durationMinutes: mins,
            completedAt: new Date().toISOString().slice(0, 10),
          });
          pushToast(`${mode} session logged (${mins}m).`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, focusMins, shortMins, longMins, label, createRecord, pushToast]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const logNow = async () => {
    const mins = mode === 'Focus' ? focusMins : mode === 'Short Break' ? shortMins : longMins;
    await createRecord('focusSessions', {
      label: label.trim() || `${mode} session`,
      mode,
      durationMinutes: mins,
      completedAt: new Date().toISOString().slice(0, 10),
    });
    pushToast(`Logged ${mins}m ${mode.toLowerCase()} session.`);
  };

  return (
    <div className="space-y-8">
      <div>
        <Link href="/productivity" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Productivity
        </Link>
        <PageHeader
          title="Focus Sessions"
          description="Configurable Pomodoro timer designed for steady, sustainable study blocks with real history logging."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-8 flex flex-col items-center text-center space-y-6">
          <SegmentedControl
            ariaLabel="Timer mode"
            value={mode}
            onChange={handleModeChange}
            options={[
              { label: 'Focus', value: 'Focus' },
              { label: 'Short Break', value: 'Short Break' },
              { label: 'Long Break', value: 'Long Break' },
            ]}
          />

          <div
            className="font-mono-data text-6xl sm:text-7xl font-semibold tracking-tight text-[var(--td-ink)] py-4"
            aria-live="off"
          >
            {mm}:{ss}
          </div>

          <div className="w-full max-w-sm">
            <FieldLabel htmlFor="fc-label">Session focus</FieldLabel>
            <Input
              id="fc-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="What are you working on?"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : 'Start timer'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(targetSeconds);
              }}
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
            <Button variant="secondary" onClick={() => void logNow()}>
              Log completed block
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full max-w-sm pt-6 border-t border-[var(--td-border)]">
            <div>
              <FieldLabel htmlFor="fc-f">Focus (m)</FieldLabel>
              <Input id="fc-f" type="number" min={5} max={120} value={focusMins} onChange={(e) => handleDurationChange('Focus', e.target.value, 25)} />
            </div>
            <div>
              <FieldLabel htmlFor="fc-sb">Short (m)</FieldLabel>
              <Input id="fc-sb" type="number" min={1} max={30} value={shortMins} onChange={(e) => handleDurationChange('Short Break', e.target.value, 5)} />
            </div>
            <div>
              <FieldLabel htmlFor="fc-lb">Long (m)</FieldLabel>
              <Input id="fc-lb" type="number" min={5} max={60} value={longMins} onChange={(e) => handleDurationChange('Long Break', e.target.value, 15)} />
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
          <h2 className="font-display text-lg font-semibold text-[var(--td-ink)] pb-3 border-b border-[var(--td-border)]">
            Session history ({data.focusSessions.length})
          </h2>
          {data.focusSessions.length === 0 ? (
            <p className="text-xs text-[var(--td-ink-muted)] py-6 text-center">
              Completed focus blocks appear here and automatically count toward logged learning hours.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--td-border)] mt-2 max-h-[380px] overflow-y-auto">
              {data.focusSessions.map((s) => (
                <li key={s.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--td-ink)] truncate">{s.label}</div>
                    <div className="text-xs text-[var(--td-ink-muted)]">
                      {s.mode} · <span className="font-mono-data">{s.completedAt}</span>
                    </div>
                  </div>
                  <span className="font-mono-data text-xs text-[var(--td-ink)] shrink-0">
                    {s.durationMinutes}m
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function FocusPage() {
  return (
    <AppShell>
      <FocusContent />
    </AppShell>
  );
}
