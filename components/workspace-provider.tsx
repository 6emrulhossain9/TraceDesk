'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '@/lib/firebase';
import {
  createEmptyWorkspace,
  createStarterTemplateWorkspace,
} from '@/lib/starter-templates';
import type { ProfileRecord, WorkspaceSnapshot } from '@/lib/types';

export type WorkspaceMode = 'loading' | 'unauthenticated' | 'sandbox' | 'cloud';

type EntityKey = Exclude<keyof WorkspaceSnapshot, 'profile'>;

interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface WorkspaceContextValue {
  mode: WorkspaceMode;
  firebaseUser: User | null;
  data: WorkspaceSnapshot;
  loading: boolean;
  error: string | null;
  theme: 'light' | 'dark';
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  toggleTheme: () => Promise<void>;
  setTheme: (next: 'light' | 'dark') => Promise<void>;
  signIn: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  enterSandbox: (withTemplates?: boolean, roadmapId?: string) => void;
  refreshWorkspace: () => Promise<void>;
  updateProfile: (patch: Partial<ProfileRecord>) => Promise<boolean>;
  createRecord: <T extends Record<string, unknown>>(entity: EntityKey, payload: T) => Promise<T & { id: string } | null>;
  updateRecord: (entity: EntityKey, id: string, patch: Record<string, unknown>) => Promise<boolean>;
  deleteRecord: (entity: EntityKey, id: string) => Promise<boolean>;
  loadStarterTemplates: (roadmapId?: string) => Promise<void>;
  clearStarterTemplates: () => Promise<void>;
  deleteAllAccountData: () => Promise<boolean>;
}

const SANDBOX_STORAGE_KEY = 'tracedeck_sandbox_v1';
const THEME_STORAGE_KEY = 'tracedeck_theme';

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function makeLocalId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function readStoredSandbox(): WorkspaceSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SANDBOX_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceSnapshot;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.skills)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSandbox(snapshot: WorkspaceSnapshot) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota issues quietly
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<WorkspaceMode>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [data, setData] = useState<WorkspaceSnapshot>(() => createEmptyWorkspace());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const applyThemeClass = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', next === 'dark');
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    }
  }, []);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = makeLocalId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchCloudWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/workspace');
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Could not load your TraceDeck workspace.');
      }
      const snapshot = (await res.json()) as WorkspaceSnapshot;
      setData(snapshot);
      setMode('cloud');
      if (snapshot.profile?.theme === 'dark' || snapshot.profile?.theme === 'light') {
        applyThemeClass(snapshot.profile.theme);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach server.';
      setError(msg);
      pushToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [applyThemeClass, pushToast]);

  // Initial theme hydration from localStorage
  useEffect(() => {
    const savedTheme =
      typeof window !== 'undefined' ? window.localStorage.getItem(THEME_STORAGE_KEY) : null;
    if (savedTheme === 'dark' || savedTheme === 'light') {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      }
      queueMicrotask(() => setThemeState(savedTheme));
    }
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await fetchCloudWorkspace();
      } else {
        const sandbox = readStoredSandbox();
        if (sandbox) {
          setData(sandbox);
          setMode('sandbox');
        } else {
          setData(createEmptyWorkspace());
          setMode('unauthenticated');
        }
        setLoading(false);
      }
    });
    return () => unsub();
  }, [fetchCloudWorkspace]);

  // Persist sandbox updates automatically when in sandbox mode
  const commitSandbox = useCallback((updater: (prev: WorkspaceSnapshot) => WorkspaceSnapshot) => {
    setData((prev) => {
      const next = updater(prev);
      writeStoredSandbox(next);
      return next;
    });
  }, []);

  const enterSandbox = useCallback(
    (withTemplates = true, roadmapId = 'soc-analyst') => {
      const snapshot = withTemplates
        ? createStarterTemplateWorkspace(roadmapId)
        : createEmptyWorkspace('local@tracedeck.local', 'Researcher');
      writeStoredSandbox(snapshot);
      setData(snapshot);
      setMode('sandbox');
      setError(null);
      setLoading(false);
      pushToast(
        withTemplates
          ? 'Template preview mode ready. Sign in with Google to save to PostgreSQL.'
          : 'Clean local sandbox created.',
        'info',
      );
    },
    [pushToast],
  );

  const signIn = useCallback(async () => {
    try {
      setError(null);
      await signInWithGoogle();
      pushToast('Signed in successfully.');
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.';
      pushToast(msg, 'error');
      return false;
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    try {
      await logOut();
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(SANDBOX_STORAGE_KEY);
      }
      setData(createEmptyWorkspace());
      setMode('unauthenticated');
      pushToast('Signed out.', 'info');
    } catch {
      pushToast('Unable to sign out right now.', 'error');
    }
  }, [pushToast]);

  const updateProfile = useCallback(
    async (patch: Partial<ProfileRecord>) => {
      if (mode === 'cloud') {
        try {
          const res = await authFetch('/api/profile', {
            method: 'PATCH',
            body: JSON.stringify(patch),
          });
          if (!res.ok) throw new Error('Could not save profile changes.');
          const body = (await res.json()) as { profile: ProfileRecord };
          setData((prev) => ({ ...prev, profile: body.profile }));
          pushToast('Profile updated.');
          return true;
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Profile update failed.', 'error');
          return false;
        }
      }
      commitSandbox((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
      pushToast('Profile updated locally.');
      return true;
    },
    [mode, commitSandbox, pushToast],
  );

  const setTheme = useCallback(
    async (next: 'light' | 'dark') => {
      applyThemeClass(next);
      if (mode === 'cloud') {
        await authFetch('/api/profile', {
          method: 'PATCH',
          body: JSON.stringify({ theme: next }),
        }).catch(() => {});
      } else if (mode === 'sandbox') {
        commitSandbox((prev) => ({ ...prev, profile: { ...prev.profile, theme: next } }));
      }
    },
    [applyThemeClass, mode, commitSandbox],
  );

  const toggleTheme = useCallback(async () => {
    await setTheme(theme === 'light' ? 'dark' : 'light');
  }, [setTheme, theme]);

  const createRecord = useCallback(
    async <T extends Record<string, unknown>>(entity: EntityKey, payload: T) => {
      const now = new Date().toISOString().slice(0, 10);
      if (mode === 'cloud') {
        try {
          const res = await authFetch(`/api/records/${entity}`, {
            method: 'POST',
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            const errBody = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(errBody.error || 'Failed to save record.');
          }
          const body = (await res.json()) as { record: T & { id: string } };
          setData((prev) => ({
            ...prev,
            [entity]: [body.record, ...(prev[entity] as unknown[])],
          }));
          return body.record;
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Save failed.', 'error');
          return null;
        }
      }

      const localRecord = {
        ...payload,
        id: makeLocalId(entity),
        updatedAt: now,
        createdAt: now,
        isTemplate: false,
      } as unknown as T & { id: string };

      commitSandbox((prev) => {
        const list = prev[entity] as unknown[];
        if (entity === 'habitEntries') {
          const p = localRecord as unknown as { habitId: string; entryDate: string };
          const filtered = (list as Array<{ habitId: string; entryDate: string }>).filter(
            (e) => !(e.habitId === p.habitId && e.entryDate === p.entryDate),
          );
          return { ...prev, [entity]: [localRecord, ...filtered] } as WorkspaceSnapshot;
        }
        return { ...prev, [entity]: [localRecord, ...list] } as WorkspaceSnapshot;
      });
      return localRecord;
    },
    [mode, commitSandbox, pushToast],
  );

  const updateRecord = useCallback(
    async (entity: EntityKey, id: string, patch: Record<string, unknown>) => {
      const now = new Date().toISOString().slice(0, 10);
      if (mode === 'cloud') {
        try {
          const res = await authFetch(`/api/records/${entity}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(patch),
          });
          if (!res.ok) throw new Error('Update failed.');
          const body = (await res.json()) as { record: Record<string, unknown> };
          setData((prev) => ({
            ...prev,
            [entity]: (prev[entity] as Array<{ id: string }>).map((item) =>
              item.id === id ? { ...item, ...body.record } : item,
            ),
          }));
          return true;
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Unable to update record.', 'error');
          return false;
        }
      }

      commitSandbox((prev) => ({
        ...prev,
        [entity]: (prev[entity] as unknown as Array<Record<string, unknown>>).map((item) => {
          if (item.id !== id) return item;
          const next: Record<string, unknown> = { ...item, ...patch, updatedAt: now };
          if (entity === 'tasks' && typeof patch.status === 'string') {
            next.completedAt = patch.status === 'Done' ? now : '';
          }
          return next;
        }),
      }) as WorkspaceSnapshot);
      return true;
    },
    [mode, commitSandbox, pushToast],
  );

  const deleteRecord = useCallback(
    async (entity: EntityKey, id: string) => {
      if (mode === 'cloud') {
        try {
          const res = await authFetch(`/api/records/${entity}/${id}`, {
            method: 'DELETE',
          });
          if (!res.ok) throw new Error('Delete failed.');
          setData((prev) => ({
            ...prev,
            [entity]: (prev[entity] as Array<{ id: string }>).filter((item) => item.id !== id),
          }));
          return true;
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Unable to delete record.', 'error');
          return false;
        }
      }

      commitSandbox((prev) => ({
        ...prev,
        [entity]: (prev[entity] as Array<{ id: string }>).filter((item) => item.id !== id),
      }));
      return true;
    },
    [mode, commitSandbox, pushToast],
  );

  const loadStarterTemplates = useCallback(
    async (roadmapId = 'soc-analyst') => {
      if (mode === 'cloud') {
        try {
          const res = await authFetch('/api/starter', {
            method: 'POST',
            body: JSON.stringify({ roadmapId }),
          });
          if (!res.ok) throw new Error('Could not import starter templates.');
          await fetchCloudWorkspace();
          pushToast('Starter templates imported.');
        } catch (err) {
          pushToast(err instanceof Error ? err.message : 'Import failed.', 'error');
        }
        return;
      }
      const starter = createStarterTemplateWorkspace(roadmapId);
      writeStoredSandbox(starter);
      setData(starter);
      setMode('sandbox');
      pushToast('Starter templates loaded in local sandbox.');
    },
    [mode, fetchCloudWorkspace, pushToast],
  );

  const clearStarterTemplates = useCallback(async () => {
    if (mode === 'cloud') {
      try {
        const res = await authFetch('/api/starter', { method: 'DELETE' });
        if (!res.ok) throw new Error('Could not remove starter templates.');
        await fetchCloudWorkspace();
        pushToast('Starter templates removed.');
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Removal failed.', 'error');
      }
      return;
    }
    commitSandbox((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => !s.isTemplate),
      learningPaths: prev.learningPaths.filter((p) => !p.isTemplate),
      labs: prev.labs.filter((l) => !l.isTemplate),
      notes: prev.notes.filter((n) => !n.isTemplate),
      projects: prev.projects.filter((p) => !p.isTemplate),
      goals: prev.goals.filter((g) => !g.isTemplate),
      tasks: prev.tasks.filter((t) => !t.isTemplate),
      profile: { ...prev.profile, starterLoaded: false },
    }));
    pushToast('All template records removed.');
  }, [mode, fetchCloudWorkspace, commitSandbox, pushToast]);

  const deleteAllAccountData = useCallback(async () => {
    if (mode === 'cloud') {
      try {
        const res = await authFetch('/api/workspace', { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete account data.');
        await logOut();
        setData(createEmptyWorkspace());
        setMode('unauthenticated');
        pushToast('Account records deleted.');
        return true;
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Deletion failed.', 'error');
        return false;
      }
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SANDBOX_STORAGE_KEY);
    }
    setData(createEmptyWorkspace());
    setMode('unauthenticated');
    pushToast('Local sandbox cleared.');
    return true;
  }, [mode, pushToast]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      mode,
      firebaseUser,
      data,
      loading,
      error,
      theme,
      toasts,
      dismissToast,
      pushToast,
      toggleTheme,
      setTheme,
      signIn,
      signOutUser,
      enterSandbox,
      refreshWorkspace: fetchCloudWorkspace,
      updateProfile,
      createRecord,
      updateRecord,
      deleteRecord,
      loadStarterTemplates,
      clearStarterTemplates,
      deleteAllAccountData,
    }),
    [
      mode,
      firebaseUser,
      data,
      loading,
      error,
      theme,
      toasts,
      dismissToast,
      pushToast,
      toggleTheme,
      setTheme,
      signIn,
      signOutUser,
      enterSandbox,
      fetchCloudWorkspace,
      updateProfile,
      createRecord,
      updateRecord,
      deleteRecord,
      loadStarterTemplates,
      clearStarterTemplates,
      deleteAllAccountData,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 text-sm rounded-lg border transition-all ${
                t.tone === 'error'
                  ? 'bg-[var(--td-danger-soft)] border-[var(--td-danger)]/30 text-[var(--td-danger)]'
                  : 'bg-[var(--td-surface)] border-[var(--td-border-strong)] text-[var(--td-ink)] shadow-sm'
              }`}
            >
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] whitespace-nowrap shrink-0"
                aria-label="Dismiss notification"
              >
                Close
              </button>
            </div>
          ))}
        </div>
      )}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider.');
  }
  return ctx;
}
