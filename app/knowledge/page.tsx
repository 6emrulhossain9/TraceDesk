'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Star, Upload } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  SegmentedControl,
  Select,
  Textarea,
} from '@/components/ui-primitives';
import type { NoteContentType } from '@/lib/types';

const NOTE_TYPES: NoteContentType[] = [
  'Technical note',
  'Linux command',
  'Networking concept',
  'Cybersecurity concept',
  'SIEM query',
  'Programming snippet',
  'Troubleshooting guide',
  'Cheat sheet',
  'Tutorial',
  'Research note',
  'Bookmark',
];

function KnowledgeContent() {
  const { data, createRecord, updateRecord, pushToast } = useWorkspace();
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<'all' | 'favorites' | 'archived'>('all');
  const [folderFilter, setFolderFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [folderName, setFolderName] = useState('Linux & Shell');
  const [contentType, setContentType] = useState<NoteContentType>('Technical note');
  const [tagsText, setTagsText] = useState('');
  const [content, setContent] = useState('');

  const folders = useMemo(() => {
    const names = new Set<string>(['General', 'Linux & Shell', 'Networking', 'SIEM & Detection']);
    for (const n of data.notes) names.add(n.folderName);
    return Array.from(names);
  }, [data.notes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.notes.filter((n) => {
      if (scope === 'archived' && !n.isArchived) return false;
      if (scope !== 'archived' && n.isArchived) return false;
      if (scope === 'favorites' && !n.isFavorite) return false;
      if (folderFilter !== 'All' && n.folderName !== folderFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.folderName.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [data.notes, search, scope, folderFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const created = await createRecord('notes', {
      categoryId: null,
      folderName: folderName.trim() || 'General',
      title: title.trim(),
      contentType,
      content,
      summary: content.slice(0, 140),
      tags,
      status: 'Published',
      isFavorite: false,
      isArchived: false,
    });
    if (created) {
      setTitle('');
      setTagsText('');
      setContent('');
      setModalOpen(false);
      pushToast('Technical note created.');
    }
  };

  const handleImportMarkdown = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const noteTitle = file.name.replace(/\.(md|markdown|txt)$/i, '');
    await createRecord('notes', {
      categoryId: null,
      folderName: 'Imported',
      title: noteTitle || 'Imported note',
      contentType: 'Technical note',
      content: text.slice(0, 20000),
      summary: text.slice(0, 140),
      tags: ['imported'],
      status: 'Draft',
      isFavorite: false,
      isArchived: false,
    });
    pushToast(`Imported "${noteTitle}".`);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        description="Structured technical notes, Linux commands, SIEM queries, and cheat sheets with full-text search."
        actions={
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt"
              onChange={(e) => void handleImportMarkdown(e)}
              className="hidden"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-3.5 h-3.5" />
              Import Markdown
            </Button>
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              New note
            </Button>
          </>
        }
      />

      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <SegmentedControl
          ariaLabel="Filter notes"
          value={scope}
          onChange={setScope}
          options={[
            { label: 'Active notes', value: 'all' },
            { label: 'Favorites', value: 'favorites' },
            { label: 'Archived', value: 'archived' },
          ]}
        />
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--td-ink-subtle)] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            aria-label="Search knowledge base"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Full-text search across titles, content, folders, and tags…"
            className="pl-9"
          />
        </div>
        <Select value={folderFilter} onChange={(e) => setFolderFilter(e.target.value)} className="md:w-48">
          <option value="All">All folders</option>
          {folders.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No notes match your filter"
          description="Save reusable Linux pipelines, SIEM detection queries, or troubleshooting checklists in Markdown."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Create technical note</Button>}
        />
      ) : (
        <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg divide-y divide-[var(--td-border)]">
          {filtered.map((note) => (
            <div
              key={note.id}
              className="p-5 flex items-start justify-between gap-4 hover:bg-[var(--td-surface-hover)] transition-colors"
            >
              <Link href={`/knowledge/${note.id}`} className="min-w-0 flex-1">
                <div className="text-sm font-medium text-[var(--td-ink)] hover:text-[var(--td-primary)]">
                  {note.title}
                </div>
                <p className="text-xs text-[var(--td-ink-muted)] mt-1 line-clamp-2">
                  {note.summary || note.content.slice(0, 140) || 'Empty note'}
                </p>
                <p className="text-[11px] text-[var(--td-ink-subtle)] mt-2">
                  {note.folderName} · {note.contentType} · {note.status}
                  {note.tags.length ? ` · ${note.tags.join(', ')}` : ''}
                  {note.isTemplate ? ' · Template' : ''}
                </p>
              </Link>
              <button
                type="button"
                onClick={() => void updateRecord('notes', note.id, { isFavorite: !note.isFavorite })}
                aria-label={note.isFavorite ? `Unfavorite "${note.title}"` : `Favorite "${note.title}"`}
                className="p-1.5 text-[var(--td-ink-subtle)] hover:text-[var(--td-warning)] cursor-pointer shrink-0"
              >
                <Star className={`w-4 h-4 ${note.isFavorite ? 'fill-current text-[var(--td-warning)]' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create technical note" maxWidth="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="nt-title" required>Title</FieldLabel>
            <Input id="nt-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="nt-folder">Folder</FieldLabel>
              <Input id="nt-folder" value={folderName} onChange={(e) => setFolderName(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="nt-type">Content type</FieldLabel>
              <Select id="nt-type" value={contentType} onChange={(e) => setContentType(e.target.value as NoteContentType)}>
                {NOTE_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="nt-tags">Tags (comma separated)</FieldLabel>
            <Input id="nt-tags" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="linux, grep, siem" />
          </div>
          <div>
            <FieldLabel htmlFor="nt-body">Markdown content</FieldLabel>
            <Textarea
              id="nt-body"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[180px] font-mono-data text-xs"
              placeholder="## Heading&#10;&#10;```bash&#10;ss -tulpn&#10;```"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save note</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function KnowledgePage() {
  return (
    <AppShell>
      <KnowledgeContent />
    </AppShell>
  );
}
