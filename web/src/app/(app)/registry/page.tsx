"use client";

import type { PlateRegistryRow } from "@/lib/types";
import { shortFetchMessage } from "@/lib/friendly-error";
import { resizeImageForUpload } from "@/lib/resize-image";
import { motion } from "framer-motion";
import { Loader2, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

const emptyExtended = {
  driverLicenseNumber: "",
  dateOfBirth: "",
  gender: "",
  maritalStatus: "",
  bloodGroup: "",
  vehicleVin: "",
  vehicleEngineNumber: "",
  vehicleBodyType: "",
};

export default function RegistryPage() {
  const [rows, setRows] = useState<PlateRegistryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [makeFilter, setMakeFilter] = useState("");

  const [plateDisplay, setPlateDisplay] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerAddress, setOwnerAddress] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleColor, setVehicleColor] = useState("");
  const [vehicleYear, setVehicleYear] = useState("");
  const [notes, setNotes] = useState("");
  const [extra, setExtra] = useState(emptyExtended);
  const [ownerPhotoFile, setOwnerPhotoFile] = useState<File | null>(null);
  const [ownerPhotoPreview, setOwnerPhotoPreview] = useState<string | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchRows = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/registry");
      const data = (await res.json()) as PlateRegistryRow[] | { error: string };
      if (res.ok && Array.isArray(data)) {
        setRows(data);
      } else {
        setRows([]);
        setLoadError("Failed to fetch.");
      }
    } catch {
      setRows([]);
      setLoadError(shortFetchMessage());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/registry");
        const data = (await res.json()) as PlateRegistryRow[] | {
          error: string;
        };
        if (cancelled) return;
        if (res.ok && Array.isArray(data)) {
          setRows(data);
          setLoadError(null);
        } else {
          setRows([]);
          setLoadError("Failed to fetch.");
        }
      } catch {
        if (cancelled) return;
        setRows([]);
        setLoadError(shortFetchMessage());
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") void fetchRows(false);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [fetchRows]);

  const makes = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => {
      if (r.vehicle_make) s.add(r.vehicle_make);
    });
    return Array.from(s).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (makeFilter && r.vehicle_make !== makeFilter) return false;
      if (!q) return true;
      const hay = [
        r.plate_display,
        r.plate_normalized,
        r.owner_name,
        r.owner_address,
        r.driver_license_number,
        r.gender,
        r.vehicle_vin,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, search, makeFilter]);

  async function addRow(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!plateDisplay.trim()) {
      setFormError("Enter a plate.");
      return;
    }
    if (!ownerName.trim()) {
      setFormError("Owner name is required.");
      return;
    }
    setSaving(true);
    const yearNum = vehicleYear.trim() ? parseInt(vehicleYear, 10) : null;
    const fd = new FormData();
    fd.set("plate_display", plateDisplay.trim());
    fd.set("owner_name", ownerName.trim());
    fd.set("owner_address", ownerAddress.trim());
    fd.set("owner_phone", ownerPhone.trim());
    fd.set("vehicle_make", vehicleMake.trim());
    fd.set("vehicle_model", vehicleModel.trim());
    fd.set("vehicle_color", vehicleColor.trim());
    fd.set(
      "vehicle_year",
      Number.isFinite(yearNum as number) && yearNum != null
        ? String(yearNum)
        : "",
    );
    fd.set("notes", notes.trim());
    fd.set("driver_license_number", extra.driverLicenseNumber.trim());
    fd.set("date_of_birth", extra.dateOfBirth.trim());
    fd.set("gender", extra.gender.trim());
    fd.set("marital_status", extra.maritalStatus.trim());
    fd.set("blood_group", extra.bloodGroup.trim());
    fd.set("vehicle_vin", extra.vehicleVin.trim());
    fd.set("vehicle_engine_number", extra.vehicleEngineNumber.trim());
    fd.set("vehicle_body_type", extra.vehicleBodyType.trim());
    if (ownerPhotoFile) {
      const resized = await resizeImageForUpload(ownerPhotoFile);
      fd.set("owner_photo", resized);
    }
    const res = await fetch("/api/registry", { method: "POST", body: fd });
    const payload = (await res.json()) as { error?: string };
    setSaving(false);
    if (!res.ok) {
      setFormError(payload.error ?? "Save failed");
      return;
    }
    setPlateDisplay("");
    setOwnerName("");
    setOwnerAddress("");
    setOwnerPhone("");
    setVehicleMake("");
    setVehicleModel("");
    setVehicleColor("");
    setVehicleYear("");
    setNotes("");
    setExtra(emptyExtended);
    setOwnerPhotoFile(null);
    setOwnerPhotoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    void fetchRows(false);
  }

  async function remove(id: string) {
    if (!confirm("Delete this registry entry?")) return;
    await fetch(`/api/registry?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    void fetchRows(false);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight">
          Registered plates
        </h1>
      </motion.div>

      {loadError && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-100"
          role="alert"
        >
          {loadError}
        </p>
      )}

      {!loading && !loadError && rows.length === 0 && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
          No plates in the database yet.
        </p>
      )}

      <motion.form
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        onSubmit={addRow}
        className="grid gap-4 rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6 dark:border-zinc-800 dark:bg-zinc-900/30 md:grid-cols-2"
      >
        <div className="md:col-span-2 flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          <Plus className="h-4 w-4" />
          Add plate
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Plate (as displayed)
          </label>
          <input
            required
            value={plateDisplay}
            onChange={(e) => setPlateDisplay(e.target.value)}
            placeholder="e.g. ABC-123-XY"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Owner name
          </label>
          <input
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Address
          </label>
          <input
            value={ownerAddress}
            onChange={(e) => setOwnerAddress(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Phone
          </label>
          <input
            value={ownerPhone}
            onChange={(e) => setOwnerPhone(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Make
          </label>
          <input
            value={vehicleMake}
            onChange={(e) => setVehicleMake(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Model
          </label>
          <input
            value={vehicleModel}
            onChange={(e) => setVehicleModel(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Color
          </label>
          <input
            value={vehicleColor}
            onChange={(e) => setVehicleColor(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Year
          </label>
          <input
            type="number"
            value={vehicleYear}
            onChange={(e) => setVehicleYear(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="md:col-span-2 mt-2 border-t border-zinc-200 pt-4 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          Extended profile & vehicle (optional)
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Passport / ID photo
          </label>
          <input
            type="file"
            accept="image/*"
            className="w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-emerald-700"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setOwnerPhotoFile(f);
              setOwnerPhotoPreview((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return f ? URL.createObjectURL(f) : null;
              });
            }}
          />
          {ownerPhotoPreview ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview blob URL */}
              <img
                src={ownerPhotoPreview}
                alt=""
                className="mt-3 max-h-40 rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
              />
            </>
          ) : null}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            {"Driver's licence no."}
          </label>
          <input
            value={extra.driverLicenseNumber}
            onChange={(e) =>
              setExtra((p) => ({ ...p, driverLicenseNumber: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Date of birth
          </label>
          <input
            type="date"
            value={extra.dateOfBirth}
            onChange={(e) =>
              setExtra((p) => ({ ...p, dateOfBirth: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Gender
          </label>
          <input
            value={extra.gender}
            onChange={(e) =>
              setExtra((p) => ({ ...p, gender: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Marital status
          </label>
          <input
            value={extra.maritalStatus}
            onChange={(e) =>
              setExtra((p) => ({ ...p, maritalStatus: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Blood group
          </label>
          <input
            value={extra.bloodGroup}
            onChange={(e) =>
              setExtra((p) => ({ ...p, bloodGroup: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            VIN
          </label>
          <input
            value={extra.vehicleVin}
            onChange={(e) =>
              setExtra((p) => ({ ...p, vehicleVin: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Engine no.
          </label>
          <input
            value={extra.vehicleEngineNumber}
            onChange={(e) =>
              setExtra((p) => ({ ...p, vehicleEngineNumber: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Body type
          </label>
          <input
            value={extra.vehicleBodyType}
            onChange={(e) =>
              setExtra((p) => ({ ...p, vehicleBodyType: e.target.value }))
            }
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-500">
            Notes
          </label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        {formError && (
          <p className="md:col-span-2 text-sm text-red-600 dark:text-red-400">
            {formError}
          </p>
        )}
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save to registry
          </button>
        </div>
      </motion.form>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            placeholder="Search plate, owner, address…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white py-2 pr-3 pl-9 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <select
          value={makeFilter}
          onChange={(e) => setMakeFilter(e.target.value)}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="">All makes</option>
          {makes.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </motion.div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
            <tr>
              <th className="px-4 py-3 font-medium">Plate</th>
              <th className="px-4 py-3 font-medium">Owner</th>
              <th className="px-4 py-3 font-medium">Vehicle</th>
              <th className="px-4 py-3 font-medium">Address</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  No registry rows.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-zinc-100 dark:border-zinc-800/80"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/registry/${r.id}`}
                      className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {r.plate_display}
                    </Link>
                    <div className="text-xs text-zinc-500">{r.plate_normalized}</div>
                  </td>
                  <td className="px-4 py-3">{r.owner_name}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {[r.vehicle_make, r.vehicle_model].filter(Boolean).join(" ") ||
                      "—"}
                    {r.vehicle_color ? ` · ${r.vehicle_color}` : ""}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {r.owner_address || "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void remove(r.id)}
                      className="inline-flex rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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
