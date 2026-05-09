import {
  PNDS_SESSION_COOKIE,
  verifySessionCookie,
} from "@/lib/pnds-session";
import { NextResponse, type NextRequest } from "next/server";

export async function runAuthMiddleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isLogin = path.startsWith("/login");
  const isLoginApi = path === "/api/auth/login";
  const isLogoutApi = path === "/api/auth/logout";

  if (isLogoutApi) {
    return NextResponse.next();
  }

  if (isLogin || isLoginApi) {
    const secret = process.env.PNDS_ACCESS_KEY;
    const token = request.cookies.get(PNDS_SESSION_COOKIE)?.value;
    if (
      isLogin &&
      secret &&
      (await verifySessionCookie(token, secret))
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/detect";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const secret = process.env.PNDS_ACCESS_KEY;
  const token = request.cookies.get(PNDS_SESSION_COOKIE)?.value;
  const ok = await verifySessionCookie(token, secret);

  if (!ok) {
    if (path.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}
