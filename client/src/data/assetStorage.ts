/**
 * Persistent browser binary storage (IndexedDB) for uploaded images and videos.
 * Falls back cleanly to in-memory map if IndexedDB is blocked in a restricted environment.
 * Designed so Phase 2 can swap this module for Supabase Storage without changing UI components.
 */

const DB_NAME = 'motion_ai_studio_assets_v1';
const STORE_NAME = 'asset_blobs';
const DB_VERSION = 1;

const memoryFallback = new Map<string, string>();
const urlCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('파일을 읽는 데 실패했습니다.'));
    reader.readAsDataURL(file);
  });
}

export async function saveAssetData(assetId: string, dataUrl: string): Promise<void> {
  urlCache.set(assetId, dataUrl);
  memoryFallback.set(assetId, dataUrl);

  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, assetId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadAssetData(assetId: string): Promise<string | null> {
  const cached = urlCache.get(assetId);
  if (cached) return cached;

  const db = await openDb();
  if (!db) {
    return memoryFallback.get(assetId) ?? null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(assetId);
      req.onsuccess = () => {
        const result = typeof req.result === 'string' ? req.result : null;
        if (result) {
          urlCache.set(assetId, result);
        }
        resolve(result ?? memoryFallback.get(assetId) ?? null);
      };
      req.onerror = () => resolve(memoryFallback.get(assetId) ?? null);
    } catch {
      resolve(memoryFallback.get(assetId) ?? null);
    }
  });
}

export async function loadAssetsMap(assetIds: string[]): Promise<Record<string, string>> {
  const entries = await Promise.all(
    assetIds.map(async (id) => {
      const data = await loadAssetData(id);
      return [id, data] as const;
    })
  );
  const out: Record<string, string> = {};
  for (const [id, data] of entries) {
    if (data) out[id] = data;
  }
  return out;
}

export async function deleteAssetData(assetId: string): Promise<void> {
  urlCache.delete(assetId);
  memoryFallback.delete(assetId);

  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(assetId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
