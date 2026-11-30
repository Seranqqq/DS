"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import FullScreenLoader, { LoaderKind } from "../components/FullScreenLoader";

type ActionEntry = { id: number; kind: LoaderKind; message?: string };

interface LoadingContextValue {
  navigate: (href: string, label?: string) => void;
  setPageReady: (path?: string) => void;
  startPageLoading: (label?: string) => void;
  runWithLoader: <T>(
    kind: LoaderKind,
    message: string,
    operation: () => Promise<T>
  ) => Promise<T>;
  isNavigating: boolean;
  navigatingTarget: string | null;
}

const LoadingContext = createContext<LoadingContextValue | null>(null);
let nextActionId = 0;

export function LoadingProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  // Navigation & route loading state
  const [navTarget, setNavTarget] = useState<string | null>(null);
  const [navLabel, setNavLabel] = useState<string>("Loading…");
  const [isNavigating, setIsNavigating] = useState(false);

  // Action operations loading state (e.g. money loader during save/delete/PDF)
  const [actionEntries, setActionEntries] = useState<ActionEntry[]>([]);

  // Ref to track the current target path to handle rapid clicks and avoid race conditions
  const targetRef = useRef<string | null>(null);
  const isNavigatingRef = useRef(false);

  const navigate = useCallback(
    (href: string, label?: string) => {
      if (href === pathname) return; // Already on this page, do not trigger loading

      const targetLabel = label || "Loading…";
      targetRef.current = href;
      isNavigatingRef.current = true;
      setNavTarget(href);
      setNavLabel(targetLabel);
      setIsNavigating(true);

      try {
        router.push(href);
      } catch (err) {
        // If router.push fails immediately, clean up loader
        targetRef.current = null;
        isNavigatingRef.current = false;
        setIsNavigating(false);
        setNavTarget(null);
      }
    },
    [pathname, router]
  );

  const startPageLoading = useCallback((label?: string) => {
    setNavLabel(label || "Loading…");
    setIsNavigating(true);
    isNavigatingRef.current = true;
  }, []);

  const setPageReady = useCallback((path?: string) => {
    // If a specific path was passed and it doesn't match the active navigation target, ignore it
    // (this happens if an older page finished fetching after user already navigated to a new page)
    if (path && targetRef.current && path !== targetRef.current) {
      return;
    }

    targetRef.current = null;
    isNavigatingRef.current = false;
    setIsNavigating(false);
    setNavTarget(null);
  }, []);

  const runWithLoader = useCallback(
    async <T,>(kind: LoaderKind, message: string, operation: () => Promise<T>): Promise<T> => {
      const id = ++nextActionId;
      setActionEntries((current) => [...current, { id, kind, message }]);
      try {
        return await operation();
      } finally {
        setActionEntries((current) => current.filter((entry) => entry.id !== id));
      }
    },
    []
  );

  // Active loader determination:
  // 1. Transaction action loader (money loader) takes precedence during database writes / PDF actions
  // 2. Navigation / initial page loading shows centered HamsterLoader
  const activeAction =
    actionEntries.filter((e) => e.kind === "money").at(-1) ?? actionEntries.at(-1);

  const activeLoader = activeAction
    ? { kind: activeAction.kind, message: activeAction.message }
    : isNavigating
    ? { kind: "hamster" as LoaderKind, message: navLabel }
    : null;

  const value = useMemo(
    () => ({
      navigate,
      setPageReady,
      startPageLoading,
      runWithLoader,
      isNavigating,
      navigatingTarget: navTarget,
    }),
    [navigate, setPageReady, startPageLoading, runWithLoader, isNavigating, navTarget]
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      {activeLoader && (
        <FullScreenLoader kind={activeLoader.kind} message={activeLoader.message} />
      )}
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) throw new Error("useLoading must be used within LoadingProvider");
  return context;
}
