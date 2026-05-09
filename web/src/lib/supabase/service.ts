import { createClient } from "@supabase/supabase-js";

/** Server-only Supabase client (bypasses RLS). Use only after session is verified. */
export function createServiceClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "https://build-placeholder.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? "build-placeholder-service-key";
  return createClient(url, key);
}
