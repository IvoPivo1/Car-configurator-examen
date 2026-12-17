import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { loginPath } from "@/lib/auth/redirect";

/**
 * Quick check before pages that need a login: without a session cookie the visitor
 * goes straight to the login page. It only looks for the cookie, it does not check
 * it, so every page and Server Action still checks the session itself (requireUser).
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(loginPath(`${pathname}${search}`), request.url));
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
