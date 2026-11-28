"use client";

import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import FullScreenLoader, { LoaderKind } from "../components/FullScreenLoader";

type Entry = { id: number; kind: LoaderKind; message?: string };
type LoadingContextValue = { runWithLoader: <T>(kind: LoaderKind, message: string, operation: () => Promise<T>) => Promise<T> };
const LoadingContext = createContext<LoadingContextValue | null>(null);
let nextLoaderId = 0;

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const runWithLoader = useCallback(async <T,>(kind: LoaderKind, message: string, operation: () => Promise<T>) => {
    const id = ++nextLoaderId;
    setEntries(current => [...current, { id, kind, message }]);
    try { return await operation(); }
    finally { setEntries(current => current.filter(entry => entry.id !== id)); }
  }, []);
  const active = entries.filter(entry => entry.kind === "money").at(-1) ?? entries.at(-1);
  const value = useMemo(() => ({ runWithLoader }), [runWithLoader]);

  return <LoadingContext.Provider value={value}>{children}{active && <FullScreenLoader kind={active.kind} message={active.message} />}</LoadingContext.Provider>;
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) throw new Error("useLoading must be used within LoadingProvider");
  return context;
}
