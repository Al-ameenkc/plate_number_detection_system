import type { ReactNode } from "react";
import type { PlateRegistryRow } from "@/lib/types";
import {
  ageFromDateOfBirth,
  formatDateOnly,
} from "@/lib/registry-display";
import Link from "next/link";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
        {children}
      </dd>
    </div>
  );
}

function dash(v: string | null | undefined) {
  const t = v?.trim();
  return t ? t : "—";
}

export function RegistryRecordDetails({
  row,
  plateLink = true,
  className = "",
}: {
  row: PlateRegistryRow;
  /** When true, plate title links to full registry detail page. */
  plateLink?: boolean;
  className?: string;
}) {
  const age = ageFromDateOfBirth(row.date_of_birth);
  const plateHeading = plateLink ? (
    <Link
      href={`/registry/${row.id}`}
      className="text-emerald-700 hover:underline dark:text-emerald-400"
    >
      {row.plate_display}
    </Link>
  ) : (
    row.plate_display
  );

  return (
    <div className={className}>
      <div className="flex flex-col gap-8">
        {row.owner_photo_url ? (
          <div>
            <p className="mb-2 text-xs font-medium text-zinc-500">
              Passport / ID photo
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- Supabase public URLs or external */}
            <img
              src={row.owner_photo_url}
              alt=""
              className="max-h-64 w-auto max-w-full rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
            />
          </div>
        ) : null}

        <div className="min-w-0 space-y-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{plateHeading}</h2>
            <p className="mt-1 font-mono text-sm text-zinc-500">
              {row.plate_normalized}
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Registered person
            </h3>
            <dl className="grid gap-5 text-sm sm:grid-cols-2 sm:gap-x-8">
              <Field label="Full name">{dash(row.owner_name)}</Field>
              <Field label="Driver's licence no.">
                {dash(row.driver_license_number)}
              </Field>
              <Field label="Date of birth">
                {formatDateOnly(row.date_of_birth)}
                {age != null ? (
                  <span className="ml-2 font-normal text-zinc-500">
                    ({age} years)
                  </span>
                ) : null}
              </Field>
              <Field label="Gender">{dash(row.gender)}</Field>
              <Field label="Marital status">{dash(row.marital_status)}</Field>
              <Field label="Blood group">{dash(row.blood_group)}</Field>
              <Field label="Phone">{dash(row.owner_phone)}</Field>
              <div className="sm:col-span-2">
                <Field label="Address">{dash(row.owner_address)}</Field>
              </div>
              {row.notes ? (
                <div className="sm:col-span-2">
                  <Field label="Notes">{row.notes}</Field>
                </div>
              ) : null}
            </dl>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Vehicle
            </h3>
            <dl className="grid gap-5 text-sm sm:grid-cols-2 sm:gap-x-8">
              <Field label="Make">{dash(row.vehicle_make)}</Field>
              <Field label="Model">{dash(row.vehicle_model)}</Field>
              <Field label="Year">
                {row.vehicle_year != null ? String(row.vehicle_year) : "—"}
              </Field>
              <Field label="Color">{dash(row.vehicle_color)}</Field>
              <Field label="Body type">{dash(row.vehicle_body_type)}</Field>
              <Field label="VIN">{dash(row.vehicle_vin)}</Field>
              <Field label="Engine no.">{dash(row.vehicle_engine_number)}</Field>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
