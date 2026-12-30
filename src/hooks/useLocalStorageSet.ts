import { useCallback, useEffect, useState } from 'react';

export function useLocalStorageSet<T extends string | number>(storageKey: string) {
  const [items, setItems] = useState<Set<T>>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set<T>(parsed);
        }
      }
    } catch {
      // Ignore storage access errors in restricted sandboxes.
    }
    return new Set<T>();
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(Array.from(items)));
    } catch {
      // Ignore storage write errors.
    }
  }, [items, storageKey]);

  const toggle = useCallback((value: T) => {
    setItems((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems(new Set<T>());
  }, []);

  return { items, toggle, clear };
}
