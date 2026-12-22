import type { Theme } from '../types';

export interface ThemeDraft {
  name: string;
  desc: string;
  audience: Theme['audience'];
  tasks: string[];
}

export const EXTENSION_FORMAT = 'couple-ludo-extension';

const QINGLV_HEADER = [0x4c, 0x47, 0x42, 0x31]; // "LGB1"
const QINGLV_SKIP_KEYS = new Set(['1,1', '11,11', '6,6']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function normalizeAudience(value: unknown): Theme['audience'] {
  return value === 'male' || value === 'female' ? value : 'common';
}

function cleanTasks(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => (typeof item === 'string' ? item.trim() : ''))
    .filter((item): item is string => item.length > 0);
}

function toDraft(record: Record<string, unknown>): ThemeDraft | null {
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const tasks = cleanTasks(record.tasks);
  if (!name || tasks.length === 0) return null;
  return {
    name,
    desc: typeof record.desc === 'string' ? record.desc.trim() : '',
    audience: normalizeAudience(record.audience),
    tasks
  };
}

/**
 * 解析扩展包 JSON。支持三种写法：
 * - 扩展包：{ "format": "couple-ludo-extension", "themes": [...] }
 * - 主题数组：[{ name, desc, audience, tasks }]
 * - 单个主题：{ name, desc, audience, tasks }
 */
export function parseThemesJson(text: string): ThemeDraft[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('JSON 格式不正确');
  }

  let raw: unknown[];
  if (Array.isArray(data)) raw = data;
  else if (isRecord(data) && Array.isArray(data.themes)) raw = data.themes;
  else if (isRecord(data) && Array.isArray(data.tasks)) raw = [data];
  else throw new Error('扩展包格式不正确，需要包含 themes 数组');

  const drafts: ThemeDraft[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const draft = toDraft(item);
    if (draft) drafts.push(draft);
  }
  if (drafts.length === 0) throw new Error('没有找到可导入的主题（需要名称和任务）');
  return drafts;
}

async function inflateQingLv(buffer: ArrayBuffer): Promise<string> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('当前浏览器不支持解压 QingLv 配置，请改用 JSON 扩展包');
  }
  const compressed = new Uint8Array(buffer).slice(4);
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Response(stream).text();
}

/** 解析 QingLv 的 .dat 配置（LGB1 头 + zlib 压缩的 JSON）。 */
export async function parseQingLvDat(buffer: ArrayBuffer, fileName = 'QingLv 配置'): Promise<ThemeDraft> {
  const header = new Uint8Array(buffer, 0, 4);
  if (!QINGLV_HEADER.every((byte, index) => header[index] === byte)) {
    throw new Error('不是有效的 QingLv .dat 配置文件');
  }

  let data: unknown;
  try {
    data = JSON.parse(await inflateQingLv(buffer));
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('当前浏览器不支持')) throw error;
    throw new Error('QingLv 配置解压或解析失败');
  }

  const events = isRecord(data) && isRecord(data.events) ? data.events : null;
  if (!events) throw new Error('QingLv 配置里没有事件');

  const tasks: string[] = [];
  for (const [key, value] of Object.entries(events)) {
    if (QINGLV_SKIP_KEYS.has(key) || !isRecord(value)) continue;
    const eventName = typeof value.name === 'string' ? value.name.trim() : '';
    const description = typeof value.description === 'string' ? value.description.trim() : '';
    if (!eventName && !description) continue;
    tasks.push(eventName && description ? `${eventName}：${description}` : eventName || description);
  }
  if (tasks.length === 0) throw new Error('QingLv 配置里没有任务');

  const baseName = fileName.replace(/\.(dat|txt|json)$/i, '').trim() || 'QingLv 配置';
  const audience: Theme['audience'] = /男同|同志|gay/i.test(baseName)
    ? 'male'
    : /女同|蕾丝|lesbian/i.test(baseName)
      ? 'female'
      : 'common';

  return { name: baseName, desc: '来自 QingLv 配置', audience, tasks };
}

/** 按文件实际内容判断：LGB1 头走 QingLv 解析，其余按 JSON 扩展包解析。 */
export async function parseExtensionFile(file: File): Promise<ThemeDraft[]> {
  const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (QINGLV_HEADER.every((byte, index) => head[index] === byte)) {
    return [await parseQingLvDat(await file.arrayBuffer(), file.name)];
  }
  return parseThemesJson(await file.text());
}

/** 把当前主题库导出成可再次导入的扩展包。 */
export function buildExtensionPack(themes: Theme[]): string {
  return JSON.stringify(
    {
      format: EXTENSION_FORMAT,
      version: 1,
      themes: themes.map(theme => ({
        name: theme.name,
        desc: theme.desc,
        audience: theme.audience,
        tasks: theme.tasks
      }))
    },
    null,
    2
  );
}
