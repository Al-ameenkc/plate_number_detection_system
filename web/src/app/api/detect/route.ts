import { createServiceClient } from "@/lib/supabase/service";
import { normalizePlate, type MatchStatus } from "@/lib/plate";
import type { PlateRegistryRow } from "@/lib/types";
import OpenAI from "openai";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const visionSchema = z.object({
  plate_text: z.string().nullable(),
  confidence: z.number().min(0).max(1),
  rationale: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const supabase = createServiceClient();

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 },
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = file.type || "image/jpeg";
    const base64 = bytes.toString("base64");
    const dataUrl = `data:${mime};base64,${base64}`;

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You read vehicle license plates from images. Respond with JSON only:
{"plate_text": string or null if unreadable, "confidence": number 0-1, "rationale": short string}
Rules: plate_text should be the plate as printed (letters/digits/spaces). If multiple plates, use the clearest front plate.`,
            },
            { type: "image_url", image_url: { url: dataUrl, detail: "low" } },
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 150,
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed: z.infer<typeof visionSchema>;
    try {
      parsed = visionSchema.parse(JSON.parse(raw));
    } catch {
      parsed = { plate_text: null, confidence: 0, rationale: "parse_error" };
    }

    const plateExtracted = parsed.plate_text?.trim() || null;
    const normalized = plateExtracted ? normalizePlate(plateExtracted) : "";

    let matchStatus: MatchStatus = "not_found";
    let registry: PlateRegistryRow | null = null;

    if (!normalized) {
      matchStatus = parsed.confidence < 0.25 ? "error" : "not_found";
    } else if (parsed.confidence < 0.35) {
      matchStatus = "ambiguous";
    } else {
      const { data: rows, error: regErr } = await supabase
        .from("plate_registry")
        .select("*")
        .eq("plate_normalized", normalized)
        .limit(2);

      if (regErr) throw regErr;
      if (rows && rows.length === 1) {
        matchStatus = "matched";
        registry = rows[0] as PlateRegistryRow;
      } else if (rows && rows.length > 1) {
        matchStatus = "ambiguous";
      } else {
        matchStatus = "not_found";
      }
    }

    const ext = mime.includes("png") ? "png" : "jpg";
    const objectPath = `uploads/${crypto.randomUUID()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("detection-images")
      .upload(objectPath, bytes, { contentType: mime, upsert: false });

    const imagePath = upErr ? null : objectPath;

    const { data: inserted, error: insErr } = await supabase
      .from("detection_events")
      .insert({
        user_id: null,
        image_path: imagePath,
        raw_model_output: { ...parsed, openai_message: raw },
        plate_extracted: plateExtracted,
        plate_normalized: normalized || null,
        match_status: matchStatus,
        registry_id: registry?.id ?? null,
      })
      .select("id")
      .single();

    if (insErr) throw insErr;

    return NextResponse.json({
      id: inserted?.id,
      plate_extracted: plateExtracted,
      plate_normalized: normalized || null,
      confidence: parsed.confidence,
      match_status: matchStatus,
      registry,
      image_path: imagePath,
      storage_error: upErr?.message ?? null,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Detection failed" },
      { status: 500 },
    );
  }
}
