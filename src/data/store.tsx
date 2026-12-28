import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CITIES, SEED_SEEDLINGS } from './catalog';
import type { SeedlingDraft } from './logic';
import type { Seedling, SeedlingRequest, Water } from './types';

const SEEDLINGS_KEY = 'tt.seedlings';
const REQUESTS_KEY = 'tt.requests';

function read<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses (storage full or blocked). */
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

interface Store {
  seedlings: Seedling[];
  addSeedling: (draft: SeedlingDraft) => Seedling | null;
  addRequest: (r: Omit<SeedlingRequest, 'id' | 'createdAt'>) => boolean;
}

const StoreContext = createContext<Store | null>(null);

const newId = () => `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [added, setAdded] = useState<Seedling[]>(() => read<Seedling>(SEEDLINGS_KEY));

  // Keep several open tabs in step.
  useEffect(() => {
    const sync = (e: StorageEvent) => e.key === SEEDLINGS_KEY && setAdded(read<Seedling>(SEEDLINGS_KEY));
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);

  const addSeedling = useCallback((d: SeedlingDraft) => {
    if (!d.type || !d.city || !d.place || !d.water || !d.location) return null;
    const name = d.name.trim();
    const notes = d.notes.trim();
    const item: Seedling = {
      id: newId(),
      name: { ar: name, en: name },
      type: d.type,
      city: d.city,
      quantity: Number(d.quantity),
      places: [d.place],
      water: Number(d.water) as Water,
      climateFit: [CITIES[d.city].climate],
      description: notes ? { ar: notes, en: notes } : undefined,
      leafColor: '#5E7A3A',
      tintColor: '#E4E6D6',
      photos: d.photos,
      location: d.location,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...read<Seedling>(SEEDLINGS_KEY)];
    if (!write(SEEDLINGS_KEY, next)) return null;
    setAdded(next);
    return item;
  }, []);

  const addRequest = useCallback<Store['addRequest']>(
    (r) => write(REQUESTS_KEY, [...read<SeedlingRequest>(REQUESTS_KEY), { ...r, id: newId(), createdAt: new Date().toISOString() }]),
    [],
  );

  const value = useMemo(
    () => ({ seedlings: [...added, ...SEED_SEEDLINGS], addSeedling, addRequest }),
    [added, addSeedling, addRequest],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
