import type { BoardEffect, BoardPack, BoardTask, TaskAudience } from './types';

export type BoardFields = Pick<BoardPack, 'boardSize' | 'cells' | 'pools' | 'sceneCardPools' | 'rules'>;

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

export function parseBoardEffect(value: unknown): BoardEffect | undefined | null {
  if (value === undefined || value === null) return undefined;
  if (!isRecord(value)) return null;
  const type = cleanText(value.type);
  if (type === 'move') {
    const amount = typeof value.value === 'number' ? Math.round(value.value) : NaN;
    if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 60) return null;
    return { type: 'move', value: amount };
  }
  if (type === 'backToStart' || type === 'skip' || type === 'again' || type === 'swap') {
    return { type };
  }
  return null;
}

function cleanAudience(value: unknown): TaskAudience {
  return value === 'male' || value === 'female' ? value : 'both';
}

export function normalizeBoardFields(record: Record<string, unknown>): BoardFields | null {
  const boardSize =
    typeof record.boardSize === 'number' && Number.isFinite(record.boardSize)
      ? Math.round(record.boardSize)
      : 0;
  if (boardSize < 20 || boardSize > 56) return null;

  const cellsValue = Array.isArray(record.cells) ? record.cells : [];
  const cells: BoardPack['cells'] = [];
  for (const rawCell of cellsValue) {
    if (!isRecord(rawCell)) return null;
    const type = cleanText(rawCell.type);
    if (!type) return null;
    const effect = parseBoardEffect(rawCell.effect);
    if (effect === null) return null;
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
  if (record.pools !== undefined && record.pools !== null) {
    if (!isRecord(record.pools)) return null;
    for (const [key, value] of Object.entries(record.pools)) {
      if (!Array.isArray(value)) return null;
      const tasks: BoardTask[] = [];
      for (const rawTask of value) {
        if (!isRecord(rawTask)) return null;
        const text = cleanText(rawTask.text);
        if (!text) continue;
        const effect = parseBoardEffect(rawTask.effect);
        if (effect === null) return null;
        tasks.push({
          text,
          audience: cleanAudience(rawTask.audience),
          ...(effect ? { effect } : {})
        });
      }
      pools[key] = tasks;
    }
  }

  const sceneCardPools: NonNullable<BoardPack['sceneCardPools']> = [];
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
    boardSize,
    cells,
    pools,
    ...(sceneCardPools.length > 0 ? { sceneCardPools } : {}),
    rules
  };
}
