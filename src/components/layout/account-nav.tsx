"use client";

import Link from "next/link";

import { LogoutButton } from "@/features/auth/logout-button";
import { authClient } from "@/lib/auth/client";
import { isAdmin } from "@/lib/auth/roles";

export const navLinkStyles =
  "rounded-full px-2 py-2 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:text-foreground sm:px-3";

/**
 * "Log in", or "Account" and "Log out" for a logged-in user, plus "Admin" for admins.
 *
 * The login state is read in the browser. The header is on every page, and the
 * catalogue pages must stay fully static (`ensureStatic`), so the server never
 * reads the cookie here. Pages that need a login check it on the server themselves.
 */
export function AccountNav() {
  const { data: session, isPending } = authClient.useSession();

  // Show nothing until the state is known, so "Log in" never flashes for a logged-in user.
  if (isPending) return null;

  if (!session) {
    return (
      <li>
        <Link href="/login" className={navLinkStyles}>
          Log in
        </Link>
      </li>
    );
  }

  return (
    <>
      {isAdmin(session.user) && (
        <li>
          <Link href="/admin" className={navLinkStyles}>
            Admin
          </Link>
        </li>
      )}
      <li>
        <Link href="/account" className={navLinkStyles}>
          Account
        </Link>
      </li>
      {/* No room on phones; the account page has a log out button too. */}
      <li className="max-sm:hidden">
        <LogoutButton className={`${navLinkStyles} cursor-pointer`} />
      </li>
    </>
  );
}
