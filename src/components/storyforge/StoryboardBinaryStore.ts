// ─── Storyboard Binary Store ────────────────────────────────────────────────
// Moves heavy panel binary fields (thumbnailData/imageData) out of localStorage
// into IndexedDB to avoid quota overflows and keep metadata storage lightweight.

interface PanelBinaryShape {
  id: string;
  thumbnailData: string;
  imageData: string;
}

interface StoryboardBinaryShape {
  id: string;
  panels: PanelBinaryShape[];
}

interface PanelAssetRecord {
  key: string;
  sbId: string;
  panelId: string;
  thumbnailData: string;
  imageData: string;
  updatedAt: number;
}

const DB_NAME = "storyforge_panel_assets";
const DB_VERSION = 1;
const STORE_NAME = "panel_assets";

function supportsIndexedDB(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function toKey(sbId: string, panelId: string): string {
  return `${sbId}::${panelId}`;
}

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("IndexedDB request failed"));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    tx.onerror = () => reject(tx.error || new Error("IndexedDB transaction failed"));
  });
}

function openDatabase(): Promise<IDBDatabase> {
  if (!supportsIndexedDB()) {
    return Promise.reject(new Error("IndexedDB unavailable"));
  }
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open IndexedDB"));
  });
}

function collectAssetRecords<T extends StoryboardBinaryShape>(storyboards: T[]): PanelAssetRecord[] {
  const now = Date.now();
  const rows: PanelAssetRecord[] = [];
  storyboards.forEach((sb) => {
    sb.panels.forEach((panel) => {
      const thumbnailData = panel.thumbnailData || "";
      const imageData = panel.imageData || "";
      if (!thumbnailData && !imageData) return;
      rows.push({
        key: toKey(sb.id, panel.id),
        sbId: sb.id,
        panelId: panel.id,
        thumbnailData,
        imageData,
        updatedAt: now,
      });
    });
  });
  return rows;
}

function binaryValueSignature(value: string): string {
  if (!value) return "0:0:0";
  const first = value.charCodeAt(0) || 0;
  const last = value.charCodeAt(value.length - 1) || 0;
  return `${value.length}:${first}:${last}`;
}

export function buildStoryboardBinarySignature<T extends StoryboardBinaryShape>(storyboards: T[]): string {
  if (storyboards.length === 0) return "EMPTY";
  return storyboards
    .map((sb) => `${sb.id}:${sb.panels.map((p) => `${p.id}:${binaryValueSignature(p.thumbnailData)}:${binaryValueSignature(p.imageData)}`).join("|")}`)
    .join("||");
}

export function stripStoryboardBinaryData<T extends StoryboardBinaryShape>(storyboards: T[]): T[] {
  return storyboards.map((sb) => {
    let sbChanged = false;
    const strippedPanels = sb.panels.map((panel) => {
      if (!panel.thumbnailData && !panel.imageData) return panel;
      sbChanged = true;
      return { ...panel, thumbnailData: "", imageData: "" };
    });
    return sbChanged ? { ...sb, panels: strippedPanels } : sb;
  });
}

export async function hydrateStoryboardBinaryData<T extends StoryboardBinaryShape>(storyboards: T[]): Promise<T[]> {
  if (!supportsIndexedDB() || storyboards.length === 0) return storyboards;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);

    const keys = storyboards.flatMap((sb) => sb.panels.map((panel) => toKey(sb.id, panel.id)));
    const rows = await Promise.all(keys.map((k) => requestToPromise(store.get(k))));
    await txDone(tx);
    db.close();

    const assets = new Map<string, PanelAssetRecord>();
    rows.forEach((row) => {
      if (row && typeof row === "object" && "key" in row) {
        const rec = row as PanelAssetRecord;
        assets.set(rec.key, rec);
      }
    });

    let changed = false;
    const merged = storyboards.map((sb) => ({
      ...sb,
      panels: sb.panels.map((panel) => {
        const rec = assets.get(toKey(sb.id, panel.id));
        if (!rec) return panel;
        const nextThumb = rec.thumbnailData || "";
        const nextImage = rec.imageData || "";
        if ((panel.thumbnailData || "") === nextThumb && (panel.imageData || "") === nextImage) {
          return panel;
        }
        changed = true;
        return { ...panel, thumbnailData: nextThumb, imageData: nextImage };
      }),
    }));

    return changed ? (merged as T[]) : storyboards;
  } catch (error) {
    console.warn("[StoryForge] IndexedDB hydrate failed:", error);
    return storyboards;
  }
}

export async function syncStoryboardBinaryData<T extends StoryboardBinaryShape>(storyboards: T[]): Promise<void> {
  if (!supportsIndexedDB()) return;
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);

    // Full sync keeps deleted/cleared panel assets from lingering in storage.
    store.clear();
    const rows = collectAssetRecords(storyboards);
    rows.forEach((row) => store.put(row));

    await txDone(tx);
    db.close();
  } catch (error) {
    console.warn("[StoryForge] IndexedDB sync failed:", error);
  }
}
