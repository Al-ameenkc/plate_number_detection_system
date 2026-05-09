"use client";

import { useScanSession, type DetectResult } from "@/components/ScanSessionContext";
import { RegistryRecordDetails } from "@/components/RegistryRecordDetails";
import { resizeImageForUpload } from "@/lib/resize-image";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";

export default function DetectPage() {
  const { savedScan, setSavedScan, clearSavedScan } = useScanSession();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const displayPreview = preview ?? savedScan?.previewUrl ?? null;
  const displayResult = savedScan?.result ?? null;

  const onFile = useCallback((f: File | null) => {
    setFile(f);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return f ? URL.createObjectURL(f) : null;
    });
  }, []);

  const scanAnother = useCallback(() => {
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setFile(null);
    clearSavedScan();
  }, [clearSavedScan]);

  async function runDetect() {
    if (!file || !preview) return;
    setLoading(true);
    try {
      const resized = await resizeImageForUpload(file);
      const fd = new FormData();
      fd.set("file", resized);
      const res = await fetch("/api/detect", { method: "POST", body: fd });
      const data = (await res.json()) as DetectResult & { error?: string };
      if (!res.ok) {
        setSavedScan(
          { ...data, error: data.error || "Request failed" },
          preview,
        );
      } else {
        setSavedScan(data, preview);
      }
    } catch {
      setSavedScan({ error: "Network error" } as DetectResult, preview);
    } finally {
      setLoading(false);
    }
  }

  const showResultPanel = displayResult || loading;

  const registryBlock = useMemo(() => {
    if (!displayResult || displayResult.error) return null;
    const r = displayResult.registry;
    if (r) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900 dark:bg-emerald-950/30"
        >
          <div className="mb-3 flex items-center gap-2 font-medium text-emerald-900 dark:text-emerald-100">
            <CheckCircle2 className="h-4 w-4" />
            Registry match (demo details)
          </div>
          <RegistryRecordDetails row={r} plateLink />
        </motion.div>
      );
    }
    if (displayResult.match_status === "not_found") {
      return <p className="text-zinc-500">Not found.</p>;
    }
    return null;
  }, [displayResult]);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-semibold tracking-tight">
          Detect plate number
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Images are resized before upload for a faster scan.
        </p>
      </motion.div>

      <div className="flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/50 p-6 dark:border-zinc-700 dark:bg-zinc-900/30"
        >
          <p className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Image
          </p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
              <Upload className="h-4 w-4" />
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-600">
              <Camera className="h-4 w-4" />
              Camera
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          {displayPreview ? (
            <Image
              src={displayPreview}
              alt="Preview"
              width={800}
              height={384}
              unoptimized
              className="mt-4 max-h-48 w-full rounded-lg object-contain"
            />
          ) : (
            <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white py-12 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950">
              <ImagePlus className="h-10 w-10" />
              <span className="text-sm">No image selected</span>
            </div>
          )}
          <button
            type="button"
            disabled={!file || loading}
            onClick={() => void runDetect()}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Run detection
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
        >
          <p className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Result
          </p>
          {!showResultPanel && (
            <p className="text-sm text-zinc-500">
              Run a scan to see the plate and any registry match.
            </p>
          )}
          {loading && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-600 dark:bg-zinc-900">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              Reading plate (usually a few seconds)…
            </div>
          )}
          {displayResult && (
            <div className="space-y-4 text-sm">
              {displayResult.error && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-red-800 dark:bg-red-950/40 dark:text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {displayResult.error}
                </div>
              )}
              {!displayResult.error && (
                <>
                  <div>
                    <span className="text-zinc-500">Extracted</span>
                    <p className="text-lg font-semibold tracking-wide">
                      {displayResult.plate_extracted || "—"}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Normalized: {displayResult.plate_normalized || "—"} ·
                      Confidence:{" "}
                      {(displayResult.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500">Status</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        displayResult.match_status === "matched"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                          : displayResult.match_status === "ambiguous"
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"
                            : "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      {displayResult.match_status}
                    </span>
                  </div>
                  {registryBlock}
                  {displayResult.storage_error ? (
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                      Image not stored: {displayResult.storage_error}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          )}

          {savedScan && (
            <button
              type="button"
              onClick={scanAnother}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <RefreshCw className="h-4 w-4" />
              Scan another plate
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
