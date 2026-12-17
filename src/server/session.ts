import "server-only";

import { io } from "next/cache";
import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { cache } from "react";

import { getAuth, type Session } from "@/lib/auth/auth";
import { loginPath } from "@/lib/auth/redirect";
import { isAdmin } from "@/lib/auth/roles";

/**
 * The logged-in user's session, or `null`. Read from the session cookie and
 * checked against the database. Cached per request, so calling it in several
 * components only checks once.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const requestHeaders = await headers();
  // Better Auth compares the session's expiry with the current time. `io()` tells
  // Next.js that this happens per request, so it is not part of a prerender.
  await io();
  return getAuth().api.getSession({ headers: requestHeaders });
});

/**
 * The logged-in user. Sends visitors who are not logged in to the login page,
 * which brings them back to `returnTo` afterwards.
 *
 * Use it in every page and Server Action that needs a user. Never trust a user id
 * sent from the browser.
 */
export async function requireUser(returnTo = "/"): Promise<Session["user"]> {
  const session = await getSession();
  if (!session) redirect(loginPath(returnTo));
  return session.user;
}

/**
 * The logged-in admin. Visitors who are not logged in go to the login page; users
 * without the admin role get the 403 page (app/forbidden.tsx).
 *
 * Call it at the top of every admin page and every admin Server Action. The admin
 * layout is not enough on its own: layouts do not run again on client navigation,
 * and Server Actions can be called without opening the page.
 */
export async function requireAdmin(returnTo = "/admin"): Promise<Session["user"]> {
  const user = await requireUser(returnTo);
  if (!isAdmin(user)) forbidden();
  return user;
}
