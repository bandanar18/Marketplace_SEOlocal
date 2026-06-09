import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type CompareKind = 'agencies' | 'services';
export const MAX_PER_KIND = 4;
const STORAGE_KEY = 'marketplace_compare_v1';

interface CompareState {
  agencies: string[];   // slugs
  services: string[];   // slugs
}

interface CompareContextValue extends CompareState {
  toggle: (kind: CompareKind, slug: string) => void;
  remove: (kind: CompareKind, slug: string) => void;
  clear: (kind?: CompareKind) => void;
  has: (kind: CompareKind, slug: string) => boolean;
  count: (kind: CompareKind) => number;
  total: number;
  /** Toast message shown when the user tries to add a 5th item. Auto-clears in ~3s. */
  warning: string;
}

const EMPTY: CompareState = { agencies: [], services: [] };
const CompareContext = createContext<CompareContextValue | undefined>(undefined);

function loadFromStorage(): CompareState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return {
      agencies: Array.isArray(parsed.agencies) ? parsed.agencies.slice(0, MAX_PER_KIND) : [],
      services: Array.isArray(parsed.services) ? parsed.services.slice(0, MAX_PER_KIND) : [],
    };
  } catch {
    return EMPTY;
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CompareState>(loadFromStorage);
  const [warning, setWarning] = useState('');

  // Persist on every change
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  // Auto-clear warnings
  useEffect(() => {
    if (!warning) return;
    const t = setTimeout(() => setWarning(''), 3000);
    return () => clearTimeout(t);
  }, [warning]);

  const toggle = useCallback((kind: CompareKind, slug: string) => {
    setState(prev => {
      const list = prev[kind];
      if (list.includes(slug)) {
        return { ...prev, [kind]: list.filter(s => s !== slug) };
      }
      if (list.length >= MAX_PER_KIND) {
        setWarning(`Solo puedes comparar hasta ${MAX_PER_KIND} ${kind === 'agencies' ? 'agencias' : 'servicios'} a la vez.`);
        return prev;
      }
      return { ...prev, [kind]: [...list, slug] };
    });
  }, []);

  const remove = useCallback((kind: CompareKind, slug: string) =>
    setState(prev => ({ ...prev, [kind]: prev[kind].filter(s => s !== slug) })), []);

  const clear = useCallback((kind?: CompareKind) => {
    if (!kind) setState(EMPTY);
    else setState(prev => ({ ...prev, [kind]: [] }));
  }, []);

  const has = useCallback((kind: CompareKind, slug: string) => state[kind].includes(slug), [state]);
  const count = useCallback((kind: CompareKind) => state[kind].length, [state]);

  const value = useMemo<CompareContextValue>(() => ({
    agencies: state.agencies,
    services: state.services,
    toggle, remove, clear, has, count,
    total: state.agencies.length + state.services.length,
    warning,
  }), [state, toggle, remove, clear, has, count, warning]);

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside a CompareProvider');
  return ctx;
}
