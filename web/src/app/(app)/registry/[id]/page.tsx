"use client";

import { RegistryRecordDetails } from "@/components/RegistryRecordDetails";
import type { PlateRegistryRow } from "@/lib/types";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function RegistryDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const missingId = !id;
  const [row, setRow] = useState<PlateRegistryRow | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => !missingId);

  useEffect(() => {
    if (missingId) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/registry/${encodeURIComponent(id)}`);
      const data = (await res.json()) as PlateRegistryRow & { error?: string };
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

  if (missingId) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/registry"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to registry
        </Link>
        <p className="text-sm text-red-600 dark:text-red-400">Missing id</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/registry"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to registry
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
          className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <RegistryRecordDetails row={row} plateLink={false} />
        </motion.div>
      )}
    </div>
  );
}
