import { useEffect, useRef, useState } from "react";

/**
 * Persists arbitrary JSON-serializable state in localStorage with a versioned key.
 * Auto-rehydrates on mount and writes on every change.
 */
export function usePersistedState<T>(key: string, initial: T, version = 1): [T, React.Dispatch<React.SetStateAction<T>>] {
  const fullKey = `lysglu:v${version}:${key}`;
  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(fullKey);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  const prevKey = useRef(fullKey);

  useEffect(() => {
    if (prevKey.current !== fullKey) return; // ainda é o estado da chave anterior
    try { window.localStorage.setItem(fullKey, JSON.stringify(state)); } catch { /* quota or serialization fail */ }
  }, [fullKey, state]);

  // Re-hydrate when the key itself changes (e.g. per-hero scoped state).
  useEffect(() => {
    if (prevKey.current === fullKey) return;
    prevKey.current = fullKey;
    try {
      const raw = window.localStorage.getItem(fullKey);
      setState(raw ? (JSON.parse(raw) as T) : initial);
    } catch {
      setState(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  return [state, setState];
}

export function clearLysgluPersistence(version = 1) {
  if (typeof window === "undefined") return;
  const prefix = `lysglu:v${version}:`;
  Object.keys(window.localStorage).filter((k) => k.startsWith(prefix)).forEach((k) => window.localStorage.removeItem(k));
}
