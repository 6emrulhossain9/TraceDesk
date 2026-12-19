'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Button, MarkdownViewer, PageHeader, Textarea } from '@/components/ui-primitives';
import { useWorkspace } from '@/components/workspace-provider';
import { authFetch } from '@/lib/firebase';
import type { WorkspaceSnapshot } from '@/lib/types';

type ContextScope = 'skills' | 'labs' | 'projects' | 'tasks' | 'career' | 'goals';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  scopesUsed?: ContextScope[];
}

function makeMessageId(prefix: 'u' | 'a'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function currentTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const SCOPE_OPTIONS: Array<{ id: ContextScope; label: string; description: string }> = [
  { id: 'skills', label: 'Skills & Evidence', description: 'Current/target proficiency and evidence counts' },
  { id: 'labs', label: 'Labs & Writeups', description: 'Recent platforms, difficulties, and statuses' },
  { id: 'projects', label: 'Projects', description: 'Active builds, stacks, and completion' },
  { id: 'tasks', label: 'Tasks & Missions', description: 'Open daily missions and priorities' },
  { id: 'career', label: 'Career Pipeline', description: 'Applications, interviews, and target role' },
  { id: 'goals', label: 'Goals', description: 'Active goals, horizons, and milestones' },
];

const QUICK_PROMPTS = [
  'What should I study today based on my current gaps?',
  'Analyze my cybersecurity skills and distinguish self-assessed vs evidence-backed items.',
  'Am I ready for a SOC Analyst internship? Give me an honest gap plan.',
  'Draft a focused 7-day defensive lab study plan using my active priorities.',
];

function buildAuthorizedContext(data: WorkspaceSnapshot, scopes: ContextScope[]): string {
  const sections: string[] = [];

  if (scopes.includes('skills')) {
    const evidenceCounts = new Map<string, number>();
    for (const ev of data.skillEvidence) {
      evidenceCounts.set(ev.skillId, (evidenceCounts.get(ev.skillId) ?? 0) + 1);
    }
    const lines = data.skills.slice(0, 30).map((s) => {
      const evCount = evidenceCounts.get(s.id) ?? 0;
      return `- ${s.name} [${s.categoryName}]: ${s.currentProficiency} -> ${s.targetProficiency}, status=${s.status}, priority=${s.priority}, evidenceCount=${evCount}`;
    });
    sections.push(`SKILLS (${data.skills.length} total):\n${lines.join('\n') || 'None recorded.'}`);
  }

  if (scopes.includes('labs')) {
    const lines = data.labs.slice(0, 20).map((l) => {
      return `- ${l.title} (${l.platform}, ${l.difficulty}, ${l.status}, ${l.durationMinutes}m, tools: ${l.toolsUsed.join(', ') || 'none'})`;
    });
    sections.push(`LABS (${data.labs.length} total):\n${lines.join('\n') || 'None recorded.'}`);
  }

  if (scopes.includes('projects')) {
    const lines = data.projects.slice(0, 15).map((p) => {
      return `- ${p.name} [${p.category}]: status=${p.status}, progress=${p.progress}%, public=${p.isPublic}, stack=${p.techStack.join(', ') || 'none'}`;
    });
    sections.push(`PROJECTS (${data.projects.length} total):\n${lines.join('\n') || 'None recorded.'}`);
  }

  if (scopes.includes('tasks')) {
    const open = data.tasks.filter((t) => t.status !== 'Done').slice(0, 20);
    const lines = open.map((t) => {
      return `- ${t.title} [priority=${t.priority}, status=${t.status}, due=${t.dueDate || 'none'}, dailyMission=${t.isDailyMission}]`;
    });
    sections.push(`OPEN TASKS (${open.length} shown):\n${lines.join('\n') || 'None open.'}`);
  }

  if (scopes.includes('career')) {
    const target = data.profile.targetRole || 'Not specified';
    const appLines = data.jobApplications.slice(0, 15).map((a) => {
      return `- ${a.company} — ${a.position} (status=${a.status}, applied=${a.appliedDate || 'n/a'})`;
    });
    const goalLines = data.careerGoals.slice(0, 5).map((g) => {
      return `- Target: ${g.targetRole}, gaps: ${g.skillGaps.join(', ') || 'none listed'}`;
    });
    sections.push(
      `CAREER (target role: ${target}):\nApplications:\n${appLines.join('\n') || 'None'}\nCareer Goals:\n${goalLines.join('\n') || 'None'}`,
    );
  }

  if (scopes.includes('goals')) {
    const lines = data.goals.filter((g) => g.status === 'Active').slice(0, 15).map((g) => {
      const done = g.milestones.filter((m) => m.done).length;
      return `- ${g.title} [${g.horizon}]: progress=${g.progress}%, milestones=${done}/${g.milestones.length}, target=${g.targetDate || 'none'}`;
    });
    sections.push(`ACTIVE GOALS:\n${lines.join('\n') || 'None active.'}`);
  }

  return sections.join('\n\n').slice(0, 11800);
}

export default function AiMentorPage() {
  const { data, mode, signIn, pushToast } = useWorkspace();
  const [selectedScopes, setSelectedScopes] = useState<ContextScope[]>(['skills', 'labs', 'tasks']);
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modelName, setModelName] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const authorizedContext = useMemo(
    () => buildAuthorizedContext(data, selectedScopes),
    [data, selectedScopes],
  );

  const toggleScope = (scope: ContextScope) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((item) => item !== scope) : [...prev, scope],
    );
  };

  const scrollToBottom = () => {
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 50);
  };

  const handleSend = async (rawPrompt?: string) => {
    const text = (rawPrompt ?? prompt).trim();
    if (!text || sending) return;
    if (text.length < 2) {
      setErrorMsg('Please enter at least 2 characters.');
      return;
    }

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: makeMessageId('u'),
      role: 'user',
      content: text,
      createdAt: currentTimeLabel(),
      scopesUsed: [...selectedScopes],
    };
    const nextHistory = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, userMsg]);
    if (!rawPrompt) setPrompt('');
    setSending(true);
    scrollToBottom();

    try {
      const payload = {
        prompt: text,
        history: nextHistory,
        contextScopes: selectedScopes,
        authorizedContext,
      };
      const res =
        mode === 'cloud'
          ? await authFetch('/api/ai/mentor', {
              method: 'POST',
              body: JSON.stringify(payload),
            })
          : await fetch('/api/ai/mentor', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });

      const body = (await res.json().catch(() => ({}))) as {
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!res.ok || !body.reply) {
        const message = body.error || 'Could not reach the AI Mentor service.';
        setErrorMsg(message);
        pushToast(message, 'error');
        return;
      }

      if (body.model) setModelName(body.model);
      setMessages((prev) => [
        ...prev,
        {
          id: makeMessageId('a'),
          role: 'assistant',
          content: body.reply ?? '',
          createdAt: currentTimeLabel(),
        },
      ]);
      scrollToBottom();
    } catch {
      const message = 'Network error while contacting the AI Mentor.';
      setErrorMsg(message);
      pushToast(message, 'error');
    } finally {
      setSending(false);
    }
  };

  const resetConversation = () => {
    setMessages([]);
    setErrorMsg(null);
  };

  return (
    <AppShell>
      <PageHeader
        title="AI Personal Mentor"
        description="Context-grounded study planning, defensive lab prioritization, and honest skill-gap critiques powered server-side."
        actions={
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <Button variant="secondary" size="sm" onClick={resetConversation}>
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Thread
              </Button>
            )}
            {mode !== 'cloud' && (
              <Button variant="primary" size="sm" onClick={() => void signIn()}>
                Sign in with Google
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--td-border)]">
              <h2 className="font-display text-sm font-semibold text-[var(--td-ink)]">
                Opt-in Workspace Context
              </h2>
              <span className="font-mono-data text-xs text-[var(--td-ink-subtle)]">
                {selectedScopes.length}/{SCOPE_OPTIONS.length}
              </span>
            </div>
            <p className="text-xs text-[var(--td-ink-muted)] leading-relaxed mb-4">
              Only checked categories are serialized and sent with your question. Unchecked modules stay private.
            </p>
            <div className="space-y-2.5">
              {SCOPE_OPTIONS.map((opt) => {
                const checked = selectedScopes.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3 p-2.5 rounded-md border transition-colors cursor-pointer ${
                      checked
                        ? 'border-[var(--td-accent)]/50 bg-[var(--td-accent-soft)]'
                        : 'border-[var(--td-border)] hover:bg-[var(--td-surface-subtle)]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleScope(opt.id)}
                      className="mt-0.5 accent-[var(--td-primary)]"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-[var(--td-ink)]">
                        {opt.label}
                      </span>
                      <span className="block text-[11px] text-[var(--td-ink-muted)] leading-snug">
                        {opt.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--td-border)] flex items-center gap-2 text-[11px] text-[var(--td-ink-muted)]">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--td-accent)] shrink-0" />
              <span>
                Payload size: <span className="font-mono-data">{authorizedContext.length}</span> / 12,000 chars
              </span>
            </div>
          </section>

          <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
            <h2 className="font-display text-sm font-semibold text-[var(--td-ink)] mb-3">
              Starter Prompts
            </h2>
            <div className="divide-y divide-[var(--td-border)]">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSend(q)}
                  className="w-full py-2.5 text-left text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] flex items-start justify-between gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span className="leading-relaxed">{q}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--td-ink-subtle)]" />
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="lg:col-span-8 flex flex-col rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] overflow-hidden min-h-[540px]">
          <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-[var(--td-border)] bg-[var(--td-surface-subtle)]">
            <div className="flex items-center gap-2 text-xs text-[var(--td-ink-muted)]">
              <Bot className="w-4 h-4 text-[var(--td-accent)]" />
              <span className="font-medium text-[var(--td-ink)]">TraceDeck Mentor</span>
              <span>·</span>
              <span>Defensive security & CS focus</span>
              {modelName && (
                <>
                  <span>·</span>
                  <span className="font-mono-data">{modelName}</span>
                </>
              )}
            </div>
            <span className="text-[11px] font-mono-data text-[var(--td-ink-subtle)]">
              {mode === 'cloud' ? 'Authenticated' : 'Preview Session'}
            </span>
          </div>

          <div className="flex-1 p-5 space-y-5 overflow-y-auto max-h-[60vh]">
            {messages.length === 0 ? (
              <div className="py-10 max-w-xl">
                <h3 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                  Ask for a grounded study critique
                </h3>
                <p className="mt-2 text-sm text-[var(--td-ink-muted)] leading-relaxed">
                  Your mentor reads only the workspace scopes you check on the left and separates
                  self-assessed skills from evidence-backed labs, notes, and projects. No mock
                  responses are returned if the server key is unavailable.
                </p>
                {mode !== 'cloud' && (
                  <p className="mt-4 text-xs text-[var(--td-warning)] border-l-2 border-[var(--td-warning)] pl-3 py-1">
                    Note: Production deployments require signing in with Google to use the server-side
                    Gemini endpoint.
                  </p>
                )}
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-md bg-[var(--td-accent-soft)] border border-[var(--td-accent)]/25 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-[var(--td-accent)]" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-[var(--td-primary)] text-[var(--td-primary-ink)]'
                        : 'bg-[var(--td-bg)] border border-[var(--td-border)] text-[var(--td-ink)]'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <MarkdownViewer content={msg.content} />
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    )}
                    <div
                      className={`mt-2 flex items-center gap-2 text-[11px] font-mono-data ${
                        msg.role === 'user' ? 'text-[var(--td-primary-ink)]/75' : 'text-[var(--td-ink-subtle)]'
                      }`}
                    >
                      <span>{msg.createdAt}</span>
                      {msg.scopesUsed && msg.scopesUsed.length > 0 && (
                        <>
                          <span>·</span>
                          <span>{msg.scopesUsed.join(', ')}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-md bg-[var(--td-surface-subtle)] border border-[var(--td-border)] flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-[var(--td-ink-muted)]" />
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2.5 text-xs text-[var(--td-ink-muted)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--td-accent)]" />
                Reviewing selected context and drafting guidance...
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-[var(--td-danger)]/30 bg-[var(--td-danger-soft)] px-4 py-3 text-xs text-[var(--td-danger)]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-4 border-t border-[var(--td-border)] bg-[var(--td-surface)]"
          >
            <label htmlFor="mentor-prompt" className="sr-only">
              Ask the AI Personal Mentor
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <Textarea
                id="mentor-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask about skill gaps, defensive lab sequencing, or internship readiness..."
                className="min-h-[64px] max-h-40 flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
              />
              <Button type="submit" variant="primary" disabled={sending || prompt.trim().length < 2}>
                <Send className="w-4 h-4" />
                Send
              </Button>
            </div>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
