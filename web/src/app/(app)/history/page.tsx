"use client";

import type { DetectionEventRow } from "@/lib/types";
import { motion } from "framer-motion";
import { Filter, Loader2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

const statuses = ["all", "matched", "not_found", "ambiguous", "error"] as const;

export default function HistoryPage() {
  const [rows, setRows] = useState<DetectionEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [plateQ, setPlateQ] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");

  const fetchRows = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) setLoading(true);
    const res = await fetch("/api/history");
    const data = (await res.json()) as DetectionEventRow[] | { error: string };
    if (res.ok && Array.isArray(data)) {
      setRows(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/history");
      const data = (await res.json()) as DetectionEventRow[] | { error: string };
      if (cancelled) return;
      if (res.ok && Array.isArray(data)) setRows(data);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(() => {
    void fetchRows(true);
  }, [fetchRows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (status !== "all" && r.match_status !== status) return false;
      if (plateQ.trim()) {
        const q = plateQ.trim().toUpperCase();
        const p = (r.plate_normalized || "").toUpperCase();
        const e = (r.plate_extracted || "").toUpperCase();
        if (!p.includes(q) && !e.includes(q)) return false;
      }
      return true;
    });
  }, [rows, status, plateQ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">History</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Past detections.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/30 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <Filter className="h-4 w-4" />
          Filters
        </div>
        <input
          type="search"
          placeholder="Plate contains…"
          value={plateQ}
          onChange={(e) => setPlateQ(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950 sm:max-w-xs"
        />
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as (typeof statuses)[number])
          }
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "All statuses" : s}
            </option>
          ))}
        </select>
      </motion.div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Plate</th>
              <th className="px-4 py-3 font-medium">Normalized</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Image</th>
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  No records match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-zinc-100 dark:border-zinc-800/80"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-zinc-600 dark:text-zinc-400">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {r.plate_extracted ? (
                      <Link
                        href={`/history/${r.id}`}
                        className="text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {r.plate_extracted}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {r.plate_normalized ? (
                      <Link
                        href={`/history/${r.id}`}
                        className="font-mono text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {r.plate_normalized}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.match_status === "matched"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                          : r.match_status === "ambiguous"
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100"
                            : "bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      {r.match_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {r.image_path ? "Stored" : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
