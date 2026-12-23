import { normalizeBoardFields } from './boardSchema';
import { DEFAULT_CONTENT_PACKS } from './defaults';
import type {
  ContentPack,
  DiceActionPack,
  DiceBodyPack,
  PoseImage,
  PosePack,
  TruthDarePack
} from './types';

export const CONTENT_STORAGE_KEY = 'couples-ludo-content-v2';
export const CONTENT_SCHEMA_VERSION = 2;

interface StoredContent {
  schemaVersion: number;
  packs: ContentPack[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function cleanTextArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => (typeof item === 'string' ? item.trim() : ''))
    .filter((item): item is string => item.length > 0);
}

function normalizePoseImages(value: unknown): PoseImage[] {
  if (!Array.isArray(value)) return [];
  const images: PoseImage[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const src = cleanText(item.src);
    const mediaId = cleanText(item.mediaId);
    const caption = cleanText(item.caption);
    if (!src && !mediaId) continue;
    images.push({ ...(src ? { src } : {}), ...(mediaId ? { mediaId } : {}), ...(caption ? { caption } : {}) });
  }
  return images;
}

function normalizePack(value: unknown): ContentPack | null {
  if (!isRecord(value)) return null;
  const id = cleanText(value.id);
  const kind = cleanText(value.kind);
  const name = cleanText(value.name);
  if (!id || !name) return null;
  const description = cleanText(value.description);
  const builtIn = value.builtIn === true;

  if (kind === 'truth-dare') {
    const truth = cleanTextArray(value.truth);
    const dare = cleanTextArray(value.dare);
    if (truth.length === 0 || dare.length === 0) return null;
    const pack: TruthDarePack = { id, kind, name, description, builtIn, truth, dare };
    return pack;
  }

  if (kind === 'dice-action') {
    const words = cleanTextArray(value.words);
    if (words.length === 0) return null;
    const pack: DiceActionPack = { id, kind, name, description, builtIn, words };
    return pack;
  }

  if (kind === 'dice-body') {
    const words = cleanTextArray(value.words);
    if (words.length === 0) return null;
    const pack: DiceBodyPack = { id, kind, name, description, builtIn, words };
    return pack;
  }

  if (kind === 'pose') {
    const images = normalizePoseImages(value.images);
    if (images.length === 0) return null;
    const pack: PosePack = { id, kind, name, description, builtIn, images };
    return pack;
  }

  if (kind === 'board') {
    const board = normalizeBoardFields(value);
    if (!board) return null;
    return { id, kind: 'board', name, description, builtIn, ...board };
  }

  return null;
}

function mergeWithDefaults(packs: ContentPack[]): ContentPack[] {
  const seedIds = new Set(DEFAULT_CONTENT_PACKS.map(pack => pack.id));
  const userPacks = packs
    .filter(pack => !pack.builtIn && !seedIds.has(pack.id))
    .map(pack => ({ ...pack, builtIn: false }));
  return [...DEFAULT_CONTENT_PACKS, ...userPacks];
}

export function loadContentStore(): StoredContent {
  let stored: unknown = null;
  let raw: string | null = null;

  if (typeof localStorage !== 'undefined') {
    try {
      raw = localStorage.getItem(CONTENT_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw);
    } catch {
      stored = null;
    }
  }

  let loadedPacks: ContentPack[] = [];
  if (isRecord(stored) && stored.schemaVersion === CONTENT_SCHEMA_VERSION && Array.isArray(stored.packs)) {
    loadedPacks = stored.packs
      .map(normalizePack)
      .filter((pack): pack is ContentPack => pack !== null);
  } else if (raw) {
    try {
      localStorage.setItem(`${CONTENT_STORAGE_KEY}.broken-${Date.now()}`, raw);
    } catch {
      // A corrupt-content backup is best-effort only.
    }
  }

  return { schemaVersion: CONTENT_SCHEMA_VERSION, packs: mergeWithDefaults(loadedPacks) };
}

export function saveContentStore(packs: ContentPack[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const payload: StoredContent = { schemaVersion: CONTENT_SCHEMA_VERSION, packs };
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage limits should not break the game; in-memory state still works.
  }
}

export function createContentPackId(kind: ContentPack['kind'], existingIds: Set<string>): string {
  const base =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  let id = `user-${kind}-${base}`;
  while (existingIds.has(id)) {
    id = `user-${kind}-${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return id;
}
