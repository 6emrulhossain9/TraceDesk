'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Button({
  variant = 'secondary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--td-accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--td-bg)] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';
  const variants = {
    primary: 'bg-[var(--td-primary)] text-[var(--td-primary-ink)] hover:bg-[var(--td-primary-hover)]',
    secondary:
      'bg-[var(--td-surface)] text-[var(--td-ink)] border border-[var(--td-border)] hover:bg-[var(--td-surface-hover)] hover:border-[var(--td-border-strong)]',
    ghost: 'text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)]',
    danger:
      'bg-[var(--td-danger-soft)] text-[var(--td-danger)] border border-[var(--td-danger)]/25 hover:bg-[var(--td-danger)] hover:text-white',
  };
  const sizes = {
    sm: 'text-xs px-3 py-1.5 min-h-[34px]',
    md: 'text-sm px-4 py-2 min-h-[40px]',
  };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-medium text-[var(--td-ink-muted)] mb-1.5">
      {children}
      {required && <span className="text-[var(--td-danger)] ml-0.5">*</span>}
    </label>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full min-h-[40px] px-3 py-2 text-sm rounded-md bg-[var(--td-surface)] text-[var(--td-ink)] border border-[var(--td-border)] placeholder:text-[var(--td-ink-subtle)] focus:outline-none focus:border-[var(--td-accent)] focus:ring-1 focus:ring-[var(--td-accent)] transition-colors',
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full min-h-[88px] px-3 py-2 text-sm rounded-md bg-[var(--td-surface)] text-[var(--td-ink)] border border-[var(--td-border)] placeholder:text-[var(--td-ink-subtle)] focus:outline-none focus:border-[var(--td-accent)] focus:ring-1 focus:ring-[var(--td-accent)] transition-colors resize-y',
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'w-full min-h-[40px] px-3 py-2 text-sm rounded-md bg-[var(--td-surface)] text-[var(--td-ink)] border border-[var(--td-border)] focus:outline-none focus:border-[var(--td-accent)] focus:ring-1 focus:ring-[var(--td-accent)] transition-colors',
        className,
      )}
      {...props}
    />
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 mb-6 border-b border-[var(--td-border)]">
      <div className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--td-ink)] text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm text-[var(--td-ink-muted)] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap shrink-0">{actions}</div>}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ label: string; value: T }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 p-1 rounded-md bg-[var(--td-surface-subtle)] border border-[var(--td-border)] overflow-x-auto max-w-full"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer',
              active
                ? 'bg-[var(--td-surface)] text-[var(--td-ink)] shadow-xs border border-[var(--td-border)]'
                : 'text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] border border-transparent',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-[var(--td-border-strong)] rounded-lg bg-[var(--td-surface)]">
      {icon && <div className="mb-3 text-[var(--td-ink-subtle)]">{icon}</div>}
      <h3 className="font-display text-base font-semibold text-[var(--td-ink)]">{title}</h3>
      <p className="mt-1 text-sm text-[var(--td-ink-muted)] max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="td-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          'w-full max-h-[90vh] flex flex-col rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] shadow-lg overflow-hidden',
          maxWidth,
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--td-border)] shrink-0">
          <div>
            <h2 id="td-modal-title" className="font-display text-lg font-semibold text-[var(--td-ink)]">
              {title}
            </h2>
            {description && <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm text-[var(--td-ink-muted)] leading-relaxed">{message}</p>
      <div className="flex items-center justify-end gap-2 mt-6">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

function CopyableCodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be restricted in some contexts
    }
  };
  return (
    <div className="my-3 rounded-md border border-[var(--td-border)] overflow-hidden bg-[var(--td-surface-subtle)]">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--td-border)] text-xs text-[var(--td-ink-muted)]">
        <span className="font-mono-data">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs font-mono-data leading-relaxed text-[var(--td-ink)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownViewer({ content }: { content: string }) {
  if (!content.trim()) {
    return <p className="text-sm text-[var(--td-ink-subtle)] italic">No content written yet.</p>;
  }
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-display prose-headings:text-[var(--td-ink)] prose-p:text-[var(--td-ink)] prose-li:text-[var(--td-ink)] prose-a:text-[var(--td-accent)] prose-table:border-collapse prose-th:border prose-th:border-[var(--td-border)] prose-th:px-3 prose-th:py-2 prose-td:border prose-td:border-[var(--td-border)] prose-td:px-3 prose-td:py-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const text = String(children).replace(/\n$/, '');
            if (match || text.includes('\n')) {
              return <CopyableCodeBlock code={text} language={match?.[1]} />;
            }
            return (
              <code
                className="px-1.5 py-0.5 rounded bg-[var(--td-surface-subtle)] border border-[var(--td-border)] font-mono-data text-xs text-[var(--td-ink)]"
                {...props}
              >
                {children}
              </code>
            );
          },
          pre({ children }) {
            return <>{children}</>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
