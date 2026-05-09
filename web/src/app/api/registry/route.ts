import { createServiceClient } from "@/lib/supabase/service";
import { normalizePlate } from "@/lib/plate";
import { NextResponse, type NextRequest } from "next/server";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("plate_registry")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

type Body = {
  plate_display: string;
  owner_name: string;
  owner_address?: string | null;
  owner_phone?: string | null;
  vehicle_make?: string | null;
  vehicle_model?: string | null;
  vehicle_color?: string | null;
  vehicle_year?: number | null;
  notes?: string | null;
  owner_photo_url?: string | null;
  driver_license_number?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  marital_status?: string | null;
  blood_group?: string | null;
  vehicle_vin?: string | null;
  vehicle_engine_number?: string | null;
  vehicle_body_type?: string | null;
  vehicle_fuel_type?: string | null;
  vehicle_transmission?: string | null;
  vehicle_registration_expiry?: string | null;
  insurance_policy_number?: string | null;
  insurance_expiry?: string | null;
};

function buildInsertPayload(body: Body) {
  const norm = normalizePlate(body.plate_display ?? "");
  const photo =
    typeof body.owner_photo_url === "string"
      ? body.owner_photo_url.trim() || null
      : body.owner_photo_url ?? null;
  return {
    plate_normalized: norm,
    plate_display: body.plate_display.trim() || norm,
    owner_name: body.owner_name.trim(),
    owner_address: body.owner_address?.trim() || null,
    owner_phone: body.owner_phone?.trim() || null,
    vehicle_make: body.vehicle_make?.trim() || null,
    vehicle_model: body.vehicle_model?.trim() || null,
    vehicle_color: body.vehicle_color?.trim() || null,
    vehicle_year: body.vehicle_year ?? null,
    notes: body.notes?.trim() || null,
    owner_photo_url: photo,
    driver_license_number: body.driver_license_number?.trim() || null,
    date_of_birth: body.date_of_birth?.trim() || null,
    gender: body.gender?.trim() || null,
    marital_status: body.marital_status?.trim() || null,
    blood_group: body.blood_group?.trim() || null,
    vehicle_vin: body.vehicle_vin?.trim() || null,
    vehicle_engine_number: body.vehicle_engine_number?.trim() || null,
    vehicle_body_type: body.vehicle_body_type?.trim() || null,
    vehicle_fuel_type: body.vehicle_fuel_type?.trim() || null,
    vehicle_transmission: body.vehicle_transmission?.trim() || null,
    vehicle_registration_expiry:
      body.vehicle_registration_expiry?.trim() || null,
    insurance_policy_number: body.insurance_policy_number?.trim() || null,
    insurance_expiry: body.insurance_expiry?.trim() || null,
  };
}

export async function POST(req: NextRequest) {
  const supabase = createServiceClient();
  const contentType = req.headers.get("content-type") ?? "";

  let body: Body;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    let ownerPhotoUrl: string | null = null;
    const file = form.get("owner_photo");
    if (file instanceof File && file.size > 0) {
      const bytes = Buffer.from(await file.arrayBuffer());
      const mime = file.type || "image/jpeg";
      const ext = mime.includes("png") ? "png" : "jpg";
      const objectPath = `owners/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("registry-owner-photos")
        .upload(objectPath, bytes, { contentType: mime, upsert: false });
      if (upErr) {
        return NextResponse.json(
          { error: `Photo upload failed: ${upErr.message}` },
          { status: 400 },
        );
      }
      const { data: pub } = supabase.storage
        .from("registry-owner-photos")
        .getPublicUrl(objectPath);
      ownerPhotoUrl = pub.publicUrl;
    }

    const yearRaw = String(form.get("vehicle_year") ?? "").trim();
    const yearNum = yearRaw ? parseInt(yearRaw, 10) : null;

    body = {
      plate_display: String(form.get("plate_display") ?? ""),
      owner_name: String(form.get("owner_name") ?? ""),
      owner_address: String(form.get("owner_address") ?? "") || null,
      owner_phone: String(form.get("owner_phone") ?? "") || null,
      vehicle_make: String(form.get("vehicle_make") ?? "") || null,
      vehicle_model: String(form.get("vehicle_model") ?? "") || null,
      vehicle_color: String(form.get("vehicle_color") ?? "") || null,
      vehicle_year: Number.isFinite(yearNum as number) ? yearNum : null,
      notes: String(form.get("notes") ?? "") || null,
      owner_photo_url: ownerPhotoUrl,
      driver_license_number:
        String(form.get("driver_license_number") ?? "") || null,
      date_of_birth: String(form.get("date_of_birth") ?? "") || null,
      gender: String(form.get("gender") ?? "") || null,
      marital_status: String(form.get("marital_status") ?? "") || null,
      blood_group: String(form.get("blood_group") ?? "") || null,
      vehicle_vin: String(form.get("vehicle_vin") ?? "") || null,
      vehicle_engine_number:
        String(form.get("vehicle_engine_number") ?? "") || null,
      vehicle_body_type: String(form.get("vehicle_body_type") ?? "") || null,
    };
  } else {
    try {
      body = (await req.json()) as Body;
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
  }

  const norm = normalizePlate(body.plate_display ?? "");
  if (!norm) {
    return NextResponse.json(
      { error: "Plate must include letters or digits" },
      { status: 400 },
    );
  }
  if (!body.owner_name?.trim()) {
    return NextResponse.json(
      { error: "Owner name is required" },
      { status: 400 },
    );
  }

  const insertPayload = buildInsertPayload(body);

  const { data, error } = await supabase
    .from("plate_registry")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(data);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const supabase = createServiceClient();
  const { error } = await supabase.from("plate_registry").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
