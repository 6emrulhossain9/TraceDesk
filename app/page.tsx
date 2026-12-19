'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, Compass, FlaskConical, FolderKanban, Moon, Sun } from 'lucide-react';
import { useWorkspace } from '@/components/workspace-provider';
import { Button } from '@/components/ui-primitives';

const MODULES = [
  { num: '01', name: 'Command Center', route: '/dashboard', desc: 'Daily missions, live streaks, weekly hours, and active projects.' },
  { num: '02', name: 'Skill Engine & Roadmaps', route: '/skills', desc: '14 cybersecurity domains, evidence-backed progression, and prerequisite trees.' },
  { num: '03', name: 'Cyber Lab Journal', route: '/labs', desc: 'Structured writeups, tools, security findings, remediation, and Markdown export.' },
  { num: '04', name: 'Knowledge Base', route: '/knowledge', desc: 'Markdown notebooks, nested folders, copyable command snippets, and full-text search.' },
  { num: '05', name: 'Project Portfolio', route: '/projects', desc: 'Internal tasks and milestones separated cleanly from your public portfolio.' },
  { num: '06', name: 'Career & Education', route: '/career', desc: 'Job pipeline, interview prep checklists, and Germany Master planning.' },
  { num: '07', name: 'Productivity & Goals', route: '/productivity', desc: 'List, Kanban, and calendar tasks, focus timer, and consistent habit tracking.' },
  { num: '08', name: 'AI Personal Mentor', route: '/ai-mentor', desc: 'Opt-in context mentoring powered by server-side Gemini for gap analysis.' },
];

export default function LandingPage() {
  const router = useRouter();
  const { mode, enterSandbox, theme, toggleTheme } = useWorkspace();

  const handleOpenWorkspace = () => {
    if (mode === 'cloud' || mode === 'sandbox') {
      router.push('/dashboard');
      return;
    }
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[var(--td-bg)] text-[var(--td-ink)]">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-30 h-16 px-6 lg:px-10 bg-[var(--td-bg)]/95 backdrop-blur-sm border-b border-[var(--td-border)] flex items-center justify-between gap-8">
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight text-[var(--td-ink)] whitespace-nowrap shrink-0"
        >
          TraceDeck
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-[var(--td-ink-muted)]">
          <a href="#modules" className="hover:text-[var(--td-ink)] transition-colors whitespace-nowrap shrink-0">
            Modules
          </a>
          <a href="#evidence" className="hover:text-[var(--td-ink)] transition-colors whitespace-nowrap shrink-0">
            Philosophy
          </a>
          <Link href="/portfolio" className="hover:text-[var(--td-ink)] transition-colors whitespace-nowrap shrink-0">
            Portfolio
          </Link>
          <Link href="/login" className="hover:text-[var(--td-ink)] transition-colors whitespace-nowrap shrink-0">
            Sign in
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="primary" size="sm" onClick={handleOpenWorkspace}>
            Open Workspace
          </Button>
        </div>
      </header>

      <main>
        {/* Asymmetric editorial hero split */}
        <section className="border-b border-[var(--td-border)] td-drafting-grid">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <p className="text-xs font-medium text-[var(--td-accent)] mb-4">
                    Personal Cybersecurity & Career Operating System
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.06] text-[var(--td-ink)] text-balance max-w-xl">
                    Build skills. Track progress. Prove your potential.
                  </h1>
                  <p className="mt-5 text-base text-[var(--td-ink-muted)] leading-relaxed max-w-lg">
                    Don&apos;t just learn skills. Build evidence that proves you have them. TraceDeck brings roadmaps, practical security labs, technical notes, project delivery, and career preparation into one calm, database-backed workspace.
                  </p>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <Button variant="primary" onClick={handleOpenWorkspace}>
                    Launch Command Center
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      enterSandbox(true, 'soc-analyst');
                      router.push('/dashboard');
                    }}
                  >
                    Explore Template Sandbox
                  </Button>
                  <button
                    type="button"
                    onClick={() => void toggleTheme()}
                    aria-label="Toggle color theme"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    {theme === 'dark' ? 'Light theme' : 'Dark theme'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] rounded-lg overflow-hidden border border-[var(--td-border)] bg-[var(--td-surface)]">
                  <img
                    src="/images/hero-workbench.jpg"
                    alt="Minimalist cybersecurity researcher desk with technical notebook and natural window light"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column index strip */}
            <div className="mt-12 pt-8 border-t border-[var(--td-border)] grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="font-mono-data text-2xl font-semibold text-[var(--td-ink)]">08</div>
                <div className="mt-1 text-xs text-[var(--td-ink-muted)]">Integrated operating modules</div>
              </div>
              <div>
                <div className="font-mono-data text-2xl font-semibold text-[var(--td-ink)]">27</div>
                <div className="mt-1 text-xs text-[var(--td-ink-muted)]">Normalized PostgreSQL tables</div>
              </div>
              <div>
                <div className="font-mono-data text-2xl font-semibold text-[var(--td-ink)]">14</div>
                <div className="mt-1 text-xs text-[var(--td-ink-muted)]">Default cybersecurity skill domains</div>
              </div>
              <div>
                <div className="font-mono-data text-2xl font-semibold text-[var(--td-ink)]">06</div>
                <div className="mt-1 text-xs text-[var(--td-ink-muted)]">Editable career roadmap templates</div>
              </div>
            </div>
          </div>
        </section>

        {/* Structured Module Index */}
        <section id="modules" className="max-w-[1360px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--td-ink)]">
                Workspace architecture
              </h2>
              <p className="mt-2 text-sm text-[var(--td-ink-muted)] max-w-xl">
                Every workflow is connected around one principle: documented practice turns theory into verifiable readiness.
              </p>
            </div>
            <Link
              href="/portfolio"
              className="text-sm font-medium text-[var(--td-primary)] hover:underline underline-offset-4 whitespace-nowrap"
            >
              View public portfolio
            </Link>
          </div>

          <div className="border-t border-[var(--td-border)] divide-y divide-[var(--td-border)]">
            {MODULES.map((m) => (
              <Link
                key={m.num}
                href={m.route}
                className="group grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-5 hover:bg-[var(--td-surface-hover)] px-3 -mx-3 rounded-md transition-colors items-baseline"
              >
                <span className="md:col-span-1 font-mono-data text-xs text-[var(--td-ink-subtle)]">
                  {m.num}
                </span>
                <span className="md:col-span-4 font-display text-lg font-medium text-[var(--td-ink)] group-hover:text-[var(--td-primary)]">
                  {m.name}
                </span>
                <span className="md:col-span-6 text-sm text-[var(--td-ink-muted)]">{m.desc}</span>
                <span className="md:col-span-1 md:text-right text-xs text-[var(--td-ink-subtle)] group-hover:text-[var(--td-primary)]">
                  Open
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Evidence showcase split */}
        <section id="evidence" className="border-t border-[var(--td-border)] bg-[var(--td-surface)]">
          <div className="max-w-[1360px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[var(--td-ink)] text-balance">
                  Evidence over empty checklists
                </h2>
                <p className="text-sm text-[var(--td-ink-muted)] leading-relaxed">
                  TraceDeck separates self-assessed claims from demonstrated skill. Connect every roadmap stage to lab writeups, packet captures, remediation reports, and public engineering projects.
                </p>
                <div className="space-y-4 pt-2 border-t border-[var(--td-border)]">
                  <div className="flex items-start gap-3">
                    <FlaskConical className="w-4 h-4 text-[var(--td-accent)] mt-0.5 shrink-0" />
                    <div className="text-sm text-[var(--td-ink)]">
                      Structured lab reporting with severity, evidence, impact, and remediation exportable to Markdown.
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-4 h-4 text-[var(--td-accent)] mt-0.5 shrink-0" />
                    <div className="text-sm text-[var(--td-ink)]">
                      Searchable Markdown notebooks with copyable Bash, KQL, and Wireshark filter snippets.
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FolderKanban className="w-4 h-4 text-[var(--td-accent)] mt-0.5 shrink-0" />
                    <div className="text-sm text-[var(--td-ink)]">
                      Strict boundary between internal notes and the public portfolio route.
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Compass className="w-4 h-4 text-[var(--td-accent)] mt-0.5 shrink-0" />
                    <div className="text-sm text-[var(--td-ink)]">
                      Dedicated Germany Master&apos;s education tracker alongside job and internship pipelines.
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <figure className="space-y-3">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[var(--td-border)] bg-[var(--td-bg)]">
                    <img
                      src="/images/portfolio-homelab.jpg"
                      alt="Compact mini-PC home lab cluster with patch cables"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="text-xs text-[var(--td-ink-muted)]">
                    Home Lab Documentation · Isolated VLAN & SIEM collection
                  </figcaption>
                </figure>
                <figure className="space-y-3">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[var(--td-border)] bg-[var(--td-bg)]">
                    <img
                      src="/images/portfolio-network.jpg"
                      alt="Isometric network routing nodes diagram in deep forest green and slate"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="text-xs text-[var(--td-ink-muted)]">
                    Network Traffic Baselines · Packet inspection & anomaly triage
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--td-border)] py-8 px-6 lg:px-10">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--td-ink-muted)]">
          <span>TraceDeck · Personal Cybersecurity, Learning & Career OS</span>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-[var(--td-ink)]">
              Command Center
            </Link>
            <Link href="/portfolio" className="hover:text-[var(--td-ink)]">
              Public Portfolio
            </Link>
            <Link href="/onboarding" className="hover:text-[var(--td-ink)]">
              Onboarding
            </Link>
            <Link href="/settings" className="hover:text-[var(--td-ink)]">
              Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
