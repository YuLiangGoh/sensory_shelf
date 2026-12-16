import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SHELF_NAME,
  type CoffeeProduct,
  type CoffeeProductInput,
  type ShelfConfig,
  type ShelfStyle,
} from '../types/coffee';
import {
  deleteShelfProduct,
  fetchShelfProducts,
  isLiveBackendConfigured,
  resetDemoData,
  upsertShelfProduct,
  verifyPasscode,
} from '../services/shelfApi';

export type SyncState = 'idle' | 'loading' | 'saving' | 'synced' | 'error';

const SHELF_CONFIGS_KEY = 'sensory_shelf_configs_v1';

function readStoredShelves(): ShelfConfig[] {
  try {
    const raw = localStorage.getItem(SHELF_CONFIGS_KEY);
    if (!raw) return [{ name: DEFAULT_SHELF_NAME, style: 'birch' }];
    const parsed = JSON.parse(raw) as ShelfConfig[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [{ name: DEFAULT_SHELF_NAME, style: 'birch' }];
  } catch {
    return [{ name: DEFAULT_SHELF_NAME, style: 'birch' }];
  }
}

export function useShelfData() {
  const [products, setProducts] = useState<CoffeeProduct[]>([]);
  const [storedShelves, setStoredShelves] = useState<ShelfConfig[]>(() =>
    readStoredShelves()
  );
  const [syncState, setSyncState] = useState<SyncState>('loading');
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [passcode, setPasscode] = useState<string>('');
  const [editorName, setEditorName] = useState<string>(() => {
    try {
      return localStorage.getItem('sensory_shelf_editor_name') || '';
    } catch {
      return '';
    }
  });

  const isLive = isLiveBackendConfigured();

  const loadProducts = useCallback(async () => {
    setSyncState('loading');
    setError(null);
    try {
      const list = await fetchShelfProducts();
      setProducts(list);
      setLastSyncedAt(new Date());
      setSyncState('synced');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shelf data');
      setSyncState('error');
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const unlockEditMode = useCallback(async (code: string, name: string): Promise<boolean> => {
    const ok = await verifyPasscode(code);
    if (ok) {
      setPasscode(code);
      setIsEditMode(true);
      const trimmedName = name.trim();
      setEditorName(trimmedName);
      try {
        localStorage.setItem('sensory_shelf_editor_name', trimmedName);
      } catch {
        // ignore storage quota errors
      }
    }
    return ok;
  }, []);

  const lockEditMode = useCallback(() => {
    setIsEditMode(false);
    setPasscode('');
  }, []);

  const saveProduct = useCallback(
    async (input: CoffeeProductInput): Promise<CoffeeProduct> => {
      setSyncState('saving');
      setError(null);
      try {
        const saved = await upsertShelfProduct(
          {
            ...input,
            updated_by: input.updated_by || editorName || 'R&D Team',
          },
          passcode
        );
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          return exists
            ? prev.map((p) => (p.id === saved.id ? saved : p))
            : [...prev, saved];
        });
        setLastSyncedAt(new Date());
        setSyncState('synced');
        return saved;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save product';
        setError(message);
        setSyncState('error');
        throw err;
      }
    },
    [editorName, passcode]
  );

  const removeProduct = useCallback(
    async (id: string): Promise<void> => {
      setSyncState('saving');
      setError(null);
      try {
        await deleteShelfProduct(id, passcode);
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setLastSyncedAt(new Date());
        setSyncState('synced');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete product';
        setError(message);
        setSyncState('error');
        throw err;
      }
    },
    [passcode]
  );

  // Merge locally configured shelves with any shelf_name discovered in Google Sheets
  const shelves = useMemo<ShelfConfig[]>(() => {
    const map = new Map<string, ShelfConfig>();
    for (const s of storedShelves) {
      map.set(s.name, s);
    }
    const autoStyles: ShelfStyle[] = ['birch', 'matcha', 'blush', 'sky', 'walnut'];
    let autoIdx = map.size;
    for (const p of products) {
      const name = p.shelf_name || DEFAULT_SHELF_NAME;
      if (!map.has(name)) {
        map.set(name, { name, style: autoStyles[autoIdx % autoStyles.length] });
        autoIdx++;
      }
    }
    if (map.size === 0) {
      map.set(DEFAULT_SHELF_NAME, { name: DEFAULT_SHELF_NAME, style: 'birch' });
    }
    return Array.from(map.values());
  }, [storedShelves, products]);

  const persistShelves = useCallback((next: ShelfConfig[]) => {
    setStoredShelves(next);
    try {
      localStorage.setItem(SHELF_CONFIGS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const addShelf = useCallback(
    (name: string, style: ShelfStyle) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      if (shelves.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
        return;
      }
      persistShelves([...shelves, { name: trimmed, style }]);
    },
    [shelves, persistShelves]
  );

  const updateShelfStyle = useCallback(
    (name: string, style: ShelfStyle) => {
      const next = shelves.map((s) => (s.name === name ? { ...s, style } : s));
      persistShelves(next);
    },
    [shelves, persistShelves]
  );

  const removeEmptyShelf = useCallback(
    (name: string) => {
      if (shelves.length <= 1) return;
      const hasItems = products.some((p) => (p.shelf_name || DEFAULT_SHELF_NAME) === name);
      if (hasItems) return;
      persistShelves(shelves.filter((s) => s.name !== name));
    },
    [shelves, products, persistShelves]
  );

  const handleResetDemo = useCallback(() => {
    if (isLive) return;
    const defaults = resetDemoData();
    setProducts(defaults);
    setLastSyncedAt(new Date());
    setSyncState('synced');
  }, [isLive]);

  return {
    products,
    shelves,
    syncState,
    error,
    lastSyncedAt,
    isLive,
    isEditMode,
    editorName,
    loadProducts,
    unlockEditMode,
    lockEditMode,
    saveProduct,
    removeProduct,
    addShelf,
    updateShelfStyle,
    removeEmptyShelf,
    handleResetDemo,
  };
}
