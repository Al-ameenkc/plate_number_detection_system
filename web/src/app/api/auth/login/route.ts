import {
  PNDS_SESSION_COOKIE,
  safeComparePassword,
  signSessionToken,
} from "@/lib/pnds-session";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const expected = process.env.PNDS_ACCESS_KEY;
  if (!expected) {
    return NextResponse.json(
      { error: "PNDS_ACCESS_KEY is not configured" },
      { status: 500 },
    );
  }

  let body: { password?: string };
  try {
    body = (await req.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const password = body.password ?? "";
  if (!safeComparePassword(password, expected)) {
    return NextResponse.json({ error: "Invalid access key" }, { status: 401 });
  }

  const token = await signSessionToken(expected);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PNDS_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
