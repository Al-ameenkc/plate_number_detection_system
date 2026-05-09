export type PlateRegistryRow = {
  id: string;
  plate_normalized: string;
  plate_display: string;
  vehicle_make: string | null;
  vehicle_model: string | null;
  vehicle_color: string | null;
  vehicle_year: number | null;
  owner_name: string;
  owner_address: string | null;
  owner_phone: string | null;
  notes: string | null;
  /** Public URL for passport-style photo (e.g. Supabase storage). */
  owner_photo_url: string | null;
  driver_license_number: string | null;
  date_of_birth: string | null;
  gender: string | null;
  marital_status: string | null;
  blood_group: string | null;
  vehicle_vin: string | null;
  vehicle_engine_number: string | null;
  vehicle_body_type: string | null;
  vehicle_fuel_type: string | null;
  vehicle_transmission: string | null;
  vehicle_registration_expiry: string | null;
  insurance_policy_number: string | null;
  insurance_expiry: string | null;
  created_at: string;
  updated_at: string;
};

export type DetectionEventRow = {
  id: string;
  user_id: string | null;
  image_path: string | null;
  raw_model_output: Record<string, unknown> | null;
  plate_extracted: string | null;
  plate_normalized: string | null;
  match_status: "matched" | "not_found" | "ambiguous" | "error";
  registry_id: string | null;
  created_at: string;
  plate_registry?: PlateRegistryRow | null;
};
