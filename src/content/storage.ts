import { DEFAULT_CONTENT_PACKS } from './defaults';
import type {
  BoardPack,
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

function normalizeBoardPack(record: Record<string, unknown>, base: {
  id: string;
  name: string;
  description: string;
  builtIn: boolean;
}): BoardPack | null {
  const boardSize = typeof record.boardSize === 'number' && Number.isFinite(record.boardSize)
    ? Math.round(record.boardSize)
    : 0;
  if (boardSize < 20 || boardSize > 56) return null;

  const cellsValue = Array.isArray(record.cells) ? record.cells : [];
  const cells: BoardPack['cells'] = [];
  for (const rawCell of cellsValue) {
    if (!isRecord(rawCell)) return null;
    const type = cleanText(rawCell.type);
    if (!type) return null;
    const effectValue = rawCell.effect;
    let effect: BoardPack['cells'][number]['effect'];
    if (effectValue !== undefined && effectValue !== null) {
      if (!isRecord(effectValue)) return null;
      const effectType = cleanText(effectValue.type);
      if (!['move', 'backToStart', 'skip', 'again', 'swap'].includes(effectType)) return null;
      if (effectType === 'move') {
        const amount = typeof effectValue.value === 'number' ? Math.round(effectValue.value) : NaN;
        if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 60) return null;
        effect = { type: 'move', value: amount };
      } else {
        effect = { type: effectType } as NonNullable<BoardPack['cells'][number]['effect']>;
      }
    }
    const text = cleanText(rawCell.text);
    cells.push({
      type,
      ...(text ? { text } : {}),
      ...(effect ? { effect } : {}),
      ...(rawCell.finish === true ? { finish: true } : {})
    });
  }
  if (cells.length !== boardSize) return null;

  const pools: BoardPack['pools'] = {};
  if (isRecord(record.pools)) {
    for (const [key, value] of Object.entries(record.pools)) {
      if (!Array.isArray(value)) continue;
      const tasks: BoardPack['pools'][string] = [];
      for (const rawTask of value) {
        if (!isRecord(rawTask)) continue;
        const text = cleanText(rawTask.text);
        if (!text) continue;
        const audienceValue = rawTask.audience;
        const audience = audienceValue === 'male' || audienceValue === 'female' ? audienceValue : 'both';
        tasks.push({ text, audience });
      }
      pools[key] = tasks;
    }
  }

  const sceneCardPools: BoardPack['sceneCardPools'] = [];
  if (Array.isArray(record.sceneCardPools)) {
    for (const rawPool of record.sceneCardPools) {
      if (!isRecord(rawPool)) continue;
      const name = cleanText(rawPool.name);
      const cards = cleanTextArray(rawPool.cards);
      if (name && cards.length > 0) sceneCardPools.push({ name, cards });
    }
  }

  const rulesValue = isRecord(record.rules) ? record.rules : {};
  const receiverValue = rulesValue.receiver;
  const rules: NonNullable<BoardPack['rules']> = {
    receiver: receiverValue === 'male' || receiverValue === 'female' ? receiverValue : 'lander',
    rerollOncePerCell: rulesValue.rerollOncePerCell !== false,
    finishReward: cleanText(rulesValue.finishReward)
  };

  return {
    ...base,
    kind: 'board',
    boardSize,
    cells,
    pools,
    ...(sceneCardPools.length > 0 ? { sceneCardPools } : {}),
    rules
  };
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
    return normalizeBoardPack(value, { id, name, description, builtIn });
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
