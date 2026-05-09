/**
 * Seed plate_registry with demo rows (optional).
 * Usage: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then:
 *   node scripts/seed-registry.mjs
 *
 * Or run supabase/seed.sql in the SQL Editor instead.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Missing SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) or SUPABASE_SERVICE_ROLE_KEY",
  );
  process.exit(1);
}

const supabase = createClient(url, key);

const rows = [
  {
    plate_normalized: "ABC123XY",
    plate_display: "ABC-123-XY",
    vehicle_make: "Toyota",
    vehicle_model: "Camry",
    vehicle_color: "Silver",
    vehicle_year: 2019,
    owner_name: "Amina Bello",
    owner_address: "12 Unity Road, Abuja",
    owner_phone: "+2348000000001",
    notes: "Demo fleet vehicle",
  },
  {
    plate_normalized: "LAG4251",
    plate_display: "LAG-4251",
    vehicle_make: "Honda",
    vehicle_model: "Accord",
    vehicle_color: "Black",
    vehicle_year: 2020,
    owner_name: "Chidi Okafor",
    owner_address: "45 Marina Street, Lagos",
    owner_phone: "+2348000000002",
    notes: null,
  },
  {
    plate_normalized: "KN123ABJ",
    plate_display: "KN 123 ABJ",
    vehicle_make: "Mercedes-Benz",
    vehicle_model: "C200",
    vehicle_color: "White",
    vehicle_year: 2021,
    owner_name: "Fatima Yusuf",
    owner_address: "7 Zaria Road, Kano",
    owner_phone: "+2348000000003",
    notes: "Company car",
  },
];

const { error } = await supabase.from("plate_registry").upsert(rows, {
  onConflict: "plate_normalized",
  ignoreDuplicates: false,
});

if (error) {
  console.error(error);
  process.exit(1);
}

console.log("Seeded plate_registry:", rows.length, "rows");
console.log("Or run ../supabase/seed.sql in the Supabase SQL Editor.");
