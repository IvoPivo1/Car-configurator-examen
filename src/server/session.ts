import "server-only";

import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getAuth, type Session } from "@/lib/auth/auth";
import { loginPath } from "@/lib/auth/redirect";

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
 * The logged-in user. Sends visitors who are not logged in to the login page (#39),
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
