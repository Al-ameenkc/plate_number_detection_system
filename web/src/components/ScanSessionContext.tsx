"use client";

import type { PlateRegistryRow } from "@/lib/types";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export type DetectResult = {
  plate_extracted: string | null;
  plate_normalized: string | null;
  confidence: number;
  match_status: string;
  registry: PlateRegistryRow | null;
  storage_error?: string | null;
  error?: string;
};

type SavedScan = {
  result: DetectResult;
  previewUrl: string;
} | null;

type ScanCtx = {
  savedScan: SavedScan;
  setSavedScan: (result: DetectResult, previewUrl: string) => void;
  clearSavedScan: () => void;
};

const ScanContext = createContext<ScanCtx | null>(null);

export function ScanSessionProvider({ children }: { children: React.ReactNode }) {
  const [savedScan, setSavedState] = useState<SavedScan>(null);

  const setSavedScan = useCallback((result: DetectResult, previewUrl: string) => {
    setSavedState((prev) => {
      if (prev?.previewUrl && prev.previewUrl !== previewUrl) {
        URL.revokeObjectURL(prev.previewUrl);
      }
      return { result, previewUrl };
    });
  }, []);

  const clearSavedScan = useCallback(() => {
    setSavedState((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }, []);

  const value = useMemo(
    () => ({ savedScan, setSavedScan, clearSavedScan }),
    [savedScan, setSavedScan, clearSavedScan],
  );

  return (
    <ScanContext.Provider value={value}>{children}</ScanContext.Provider>
  );
}

export function useScanSession() {
  const ctx = useContext(ScanContext);
  if (!ctx) {
    throw new Error("useScanSession must be used within ScanSessionProvider");
  }
  return ctx;
}
