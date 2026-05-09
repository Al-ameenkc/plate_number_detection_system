-- Extended owner + vehicle fields for registry detail views (demo / thesis)

alter table public.plate_registry
  add column if not exists owner_photo_url text,
  add column if not exists driver_license_number text,
  add column if not exists date_of_birth date,
  add column if not exists gender text,
  add column if not exists marital_status text,
  add column if not exists blood_group text,
  add column if not exists vehicle_vin text,
  add column if not exists vehicle_engine_number text,
  add column if not exists vehicle_body_type text,
  add column if not exists vehicle_fuel_type text,
  add column if not exists vehicle_transmission text,
  add column if not exists vehicle_registration_expiry date,
  add column if not exists insurance_policy_number text,
  add column if not exists insurance_expiry date;
