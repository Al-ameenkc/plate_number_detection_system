export const PNDS_SESSION_COOKIE = "pnds_session";

const HMAC_MSG = "pnds-app-session-v1";

function arrayBufferToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let str = "";
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]!);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

export async function signSessionToken(secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(HMAC_MSG));
  return arrayBufferToBase64Url(sig);
}

export async function verifySessionCookie(
  cookieValue: string | undefined,
  secret: string | undefined,
): Promise<boolean> {
  if (!cookieValue || !secret) return false;
  const expected = await signSessionToken(secret);
  const enc = new TextEncoder();
  return timingSafeEqualBytes(enc.encode(cookieValue), enc.encode(expected));
}

export function safeComparePassword(
  provided: string,
  expected: string | undefined,
): boolean {
  if (expected === undefined || expected.length === 0) return false;
  const enc = new TextEncoder();
  return timingSafeEqualBytes(enc.encode(provided), enc.encode(expected));
}
