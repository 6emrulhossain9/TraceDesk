'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Archive, ArrowLeft, Copy, Download, Save, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  MarkdownViewer,
  PageHeader,
  Select,
  Textarea,
} from '@/components/ui-primitives';
import { slugify } from '@/lib/domain';
import { exportAsMarkdown } from '@/lib/export-utils';
import type { KnowledgeNoteRecord } from '@/lib/types';

function KnowledgeDetailContent() {
  const params = useParams<{ id: string }>();
  const { data } = useWorkspace();

  const note = data.notes.find((n) => n.id === params.id);
  if (!note) {
    return (
      <EmptyState
        title="Note not found"
        description="This note may have been deleted."
        action={
          <Link href="/knowledge">
            <Button variant="secondary">Back to Knowledge Base</Button>
          </Link>
        }
      />
    );
  }

  return <KnowledgeEditor key={note.id} note={note} />;
}

function KnowledgeEditor({ note }: { note: KnowledgeNoteRecord }) {
  const router = useRouter();
  const { createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();

  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [status, setStatus] = useState<'Draft' | 'Published'>(note.status);
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = async () => {
    await updateRecord('notes', note.id, {
      title: title.trim() || note.title,
      content,
      summary: content.slice(0, 140),
      status,
    });
    pushToast('Note saved.');
  };

  const handleDuplicate = async () => {
    const copy = await createRecord('notes', {
      categoryId: note.categoryId,
      folderName: note.folderName,
      title: `${note.title} (Copy)`,
      contentType: note.contentType,
      content,
      summary: content.slice(0, 140),
      tags: note.tags,
      status: 'Draft',
      isFavorite: false,
      isArchived: false,
    });
    if (copy) {
      pushToast('Note duplicated.');
      router.push(`/knowledge/${copy.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/knowledge"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Knowledge Base
        </Link>
        <PageHeader
          title={title || note.title}
          description={`${note.folderName} · ${note.contentType} · ${status}`}
          actions={
            <>
              <Select
                aria-label="Note publication status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Draft' | 'Published')}
                className="w-32"
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </Select>
              <Button variant="secondary" size="sm" onClick={() => void handleDuplicate()}>
                <Copy className="w-3.5 h-3.5" />
                Duplicate
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  exportAsMarkdown(`${slugify(title)}.md`, `# ${title}\n\n${content}`);
                  pushToast('Markdown exported.');
                }}
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  void updateRecord('notes', note.id, { isArchived: !note.isArchived });
                  pushToast(note.isArchived ? 'Note restored.' : 'Note archived.', 'info');
                }}
              >
                <Archive className="w-3.5 h-3.5" />
                {note.isArchived ? 'Restore' : 'Archive'}
              </Button>
              <Button variant="primary" size="sm" onClick={() => void handleSave()}>
                <Save className="w-3.5 h-3.5" />
                Save
              </Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </>
          }
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <Input
          aria-label="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="max-w-lg font-medium"
        />
        <div className="hidden sm:flex items-center gap-1 p-1 rounded-md bg-[var(--td-surface-subtle)] border border-[var(--td-border)]">
          {(['split', 'edit', 'preview'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`px-3 py-1 text-xs rounded-sm capitalize cursor-pointer ${
                viewMode === m
                  ? 'bg-[var(--td-surface)] text-[var(--td-ink)] font-medium border border-[var(--td-border)]'
                  : 'text-[var(--td-ink-muted)] hover:text-[var(--td-ink)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-6 ${viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
        {viewMode !== 'preview' && (
          <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-4">
            <div className="text-xs font-medium text-[var(--td-ink-subtle)] mb-2">Markdown source</div>
            <Textarea
              aria-label="Markdown editor"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[420px] font-mono-data text-xs border-0 focus:ring-0 px-0 bg-transparent"
            />
          </div>
        )}
        {viewMode !== 'edit' && (
          <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 min-h-[420px]">
            <div className="text-xs font-medium text-[var(--td-ink-subtle)] mb-3 pb-2 border-b border-[var(--td-border)]">
              Preview (code blocks include one-click copy)
            </div>
            <MarkdownViewer content={content} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete note?"
        message={`Delete "${note.title}" permanently?`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteRecord('notes', note.id);
          pushToast('Note deleted.', 'info');
          router.push('/knowledge');
        }}
      />
    </div>
  );
}

export default function KnowledgeDetailPage() {
  return (
    <AppShell>
      <KnowledgeDetailContent />
    </AppShell>
  );
}
