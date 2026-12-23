import { normalizeBoardFields } from './boardSchema';
import type { ContentPackDraft } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function textList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => (typeof item === 'string' ? item.trim() : ''))
    .filter((item): item is string => item.length > 0);
}

/**
 * 解析 v2 内容扩展包。v1 主题扩展包和 QingLv .dat 仍由原入口处理。
 */
export function parseContentJson(payload: string): ContentPackDraft[] {
  let data: unknown;
  try {
    data = JSON.parse(payload);
  } catch {
    throw new Error('JSON 格式不正确');
  }

  if (!isRecord(data) || data.format !== 'couple-ludo-content' || data.version !== 2) {
    throw new Error('不是 v2 内容扩展包（需要 format: couple-ludo-content, version: 2）');
  }
  if (!Array.isArray(data.packs) || data.packs.length === 0) {
    throw new Error('扩展包里没有 packs');
  }

  const drafts: ContentPackDraft[] = [];
  for (const [index, item] of data.packs.entries()) {
    if (!isRecord(item)) throw new Error(`第 ${index + 1} 个内容包格式不正确`);
    const kind = text(item.kind);
    const name = text(item.name);
    const description = text(item.description);
    if (!name) throw new Error(`第 ${index + 1} 个内容包缺少 name`);

    if (kind === 'truth-dare') {
      const truth = textList(item.truth);
      const dare = textList(item.dare);
      if (truth.length === 0 || dare.length === 0) {
        throw new Error(`「${name}」需要同时包含真心话和大冒险`);
      }
      drafts.push({ kind, name, description, truth, dare });
      continue;
    }

    if (kind === 'dice-action' || kind === 'dice-body') {
      const words = textList(item.words);
      if (words.length === 0) throw new Error(`「${name}」的词库为空`);
      drafts.push({ kind, name, description, words });
      continue;
    }

    if (kind === 'board') {
      const board = normalizeBoardFields(item);
      if (!board) throw new Error(`「${name}」的棋盘配置不正确`);
      drafts.push({ kind: 'board', name, description, ...board });
      continue;
    }

    throw new Error(`第 ${index + 1} 个内容包类型不支持：${kind || '(空)'}`);
  }

  return drafts;
}

export async function parseContentFile(file: File): Promise<ContentPackDraft[]> {
  return parseContentJson(await file.text());
}
