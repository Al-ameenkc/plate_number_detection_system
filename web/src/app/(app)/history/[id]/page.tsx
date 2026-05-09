"use client";

import { RegistryRecordDetails } from "@/components/RegistryRecordDetails";
import type { DetectionEventRow, PlateRegistryRow } from "@/lib/types";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

function asRegistry(
  v: PlateRegistryRow | PlateRegistryRow[] | null | undefined,
): PlateRegistryRow | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export default function HistoryDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const missingId = !id;
  const [row, setRow] = useState<DetectionEventRow | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => !missingId);

  useEffect(() => {
    if (missingId) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/history/${encodeURIComponent(id)}`);
      const data = (await res.json()) as DetectionEventRow & { error?: string };
      if (cancelled) return;
      if (!res.ok) {
        setErr(data.error ?? "Failed to load");
        setRow(null);
      } else {
        setRow(data);
        setErr(null);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id, missingId]);

  const reg = row ? asRegistry(row.plate_registry) : null;

  if (missingId) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/history"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to history
        </Link>
        <p className="text-sm text-red-600 dark:text-red-400">Missing id</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/history"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to history
      </Link>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
        </div>
      )}

      {err && !loading && (
        <p className="text-sm text-red-600 dark:text-red-400">{err}</p>
      )}

      {row && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Detection details
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              {new Date(row.created_at).toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-3 text-sm font-medium text-zinc-500">
              Read from image
            </h2>
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="text-xs text-zinc-500">Plate (extracted)</dt>
                <dd className="font-medium">{row.plate_extracted || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Normalized</dt>
                <dd className="font-mono">{row.plate_normalized || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Status</dt>
                <dd>{row.match_status}</dd>
              </div>
              <div>
                <dt className="text-xs text-zinc-500">Image stored</dt>
                <dd>{row.image_path ? "Yes" : "No"}</dd>
              </div>
            </dl>
          </div>

          {reg ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
              <h2 className="mb-4 text-sm font-medium text-emerald-900 dark:text-emerald-100">
                Registry record
              </h2>
              <RegistryRecordDetails row={reg} plateLink />
            </div>
          ) : row.match_status === "matched" ? (
            <p className="text-sm text-zinc-500">
              No linked registry row (ID may be missing).
            </p>
          ) : null}
        </motion.div>
      )}
    </div>
  );
}
