const DB_NAME = 'couples-ludo-media';
const STORE_NAME = 'pose-images';
const DB_VERSION = 1;

interface StoredPoseImage {
  id: string;
  name: string;
  type: string;
  blob: Blob;
  createdAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前浏览器不支持本地图片存储'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('无法打开本地图片存储'));
  });
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('本地图片存储操作失败'));
  });
}

export async function savePoseImages(files: File[]): Promise<{ mediaId: string; name: string }[]> {
  if (files.length === 0) return [];
  const invalid = files.find(file => !file.type.startsWith('image/'));
  if (invalid) throw new Error(`「${invalid.name}」不是图片文件`);
  const tooLarge = files.find(file => file.size > 20 * 1024 * 1024);
  if (tooLarge) throw new Error(`「${tooLarge.name}」超过 20MB`);

  const database = await openDatabase();
  const ids: string[] = [];
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      for (const file of files) {
        const mediaId =
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? `pose-${crypto.randomUUID()}`
            : `pose-${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
        ids.push(mediaId);
        const record: StoredPoseImage = {
          id: mediaId,
          name: file.name,
          type: file.type,
          blob: file,
          createdAt: Date.now()
        };
        store.put(record);
      }
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('图片保存失败'));
      transaction.onabort = () => reject(transaction.error ?? new Error('图片保存被中止'));
    });
  } catch (error) {
    await deletePoseImages(ids).catch(() => undefined);
    throw error;
  } finally {
    database.close();
  }
  return ids.map((mediaId, index) => ({ mediaId, name: files[index].name }));
}

export async function getPoseImage(mediaId: string): Promise<Blob | null> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const record = await requestResult(store.get(mediaId)) as StoredPoseImage | undefined;
    return record?.blob ?? null;
  } finally {
    database.close();
  }
}

export async function deletePoseImages(mediaIds: string[]): Promise<void> {
  if (mediaIds.length === 0) return;
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      for (const mediaId of mediaIds) store.delete(mediaId);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('图片删除失败'));
      transaction.onabort = () => reject(transaction.error ?? new Error('图片删除被中止'));
    });
  } finally {
    database.close();
  }
}
