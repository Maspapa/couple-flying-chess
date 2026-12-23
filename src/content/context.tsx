import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react';
import { createContentPackId, loadContentStore, saveContentStore } from './storage';
import type { ContentPack, ContentPackDraft, ContentPackKind } from './types';

export interface ImportResultItem {
  id: string;
  kind: ContentPackKind;
  name: string;
  updated: boolean;
}

export interface ImportResult {
  items: ImportResultItem[];
  added: number;
  updated: number;
}

interface ContentContextValue {
  packs: ContentPack[];
  importPacks: (drafts: ContentPackDraft[]) => ImportResult;
  removePack: (id: string) => boolean;
}

const ContentContext = createContext<ContentContextValue | null>(null);

function findTargetName(
  packs: ContentPack[],
  kind: ContentPackKind,
  requestedName: string
): { name: string; existing: ContentPack | null } {
  const base = requestedName.trim();
  const exactUser = packs.find(pack => !pack.builtIn && pack.kind === kind && pack.name === base);
  if (exactUser) return { name: base, existing: exactUser };

  let name = base;
  let suffix = 1;
  while (packs.some(pack => pack.kind === kind && pack.name === name)) {
    name = `${base}（自定义${suffix > 1 ? ` ${suffix}` : ''}）`;
    suffix += 1;
    const existingUser = packs.find(pack => !pack.builtIn && pack.kind === kind && pack.name === name);
    if (existingUser) return { name, existing: existingUser };
  }
  return { name, existing: null };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [packs, setPacks] = useState<ContentPack[]>(() => loadContentStore().packs);
  const packsRef = useRef(packs);

  useEffect(() => {
    saveContentStore(packs);
  }, [packs]);

  const commit = useCallback((next: ContentPack[]) => {
    packsRef.current = next;
    setPacks(next);
    saveContentStore(next);
  }, []);

  const importPacks = useCallback((drafts: ContentPackDraft[]): ImportResult => {
    const items: ImportResultItem[] = [];
    const next = [...packsRef.current];
    let added = 0;
    let updated = 0;

    for (const draft of drafts) {
      const target = findTargetName(next, draft.kind, draft.name);
      if (target.existing) {
        const existing = target.existing;
        const replacement = {
          ...existing,
          ...draft,
          id: existing.id,
          name: existing.name,
          builtIn: false
        } as ContentPack;
        const index = next.findIndex(pack => pack.id === existing.id);
        if (index >= 0) next[index] = replacement;
        items.push({ id: existing.id, kind: existing.kind, name: existing.name, updated: true });
        updated += 1;
      } else {
        const id = createContentPackId(draft.kind, new Set(next.map(pack => pack.id)));
        const created = { ...draft, id, name: target.name, builtIn: false } as ContentPack;
        next.push(created);
        items.push({ id, kind: created.kind, name: created.name, updated: false });
        added += 1;
      }
    }

    if (items.length > 0) commit(next);
    return { items, added, updated };
  }, [commit]);

  const removePack = useCallback((id: string): boolean => {
    const existing = packsRef.current.find(pack => pack.id === id);
    if (!existing || existing.builtIn) return false;
    commit(packsRef.current.filter(pack => pack.id !== id));
    return true;
  }, [commit]);

  const value = useMemo<ContentContextValue>(
    () => ({ packs, importPacks, removePack }),
    [packs, importPacks, removePack]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const value = useContext(ContentContext);
  if (!value) throw new Error('useContent must be used inside ContentProvider');
  return value;
}
