import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import type { Auth } from "./auth";

/**
 * Better Auth in the browser. The forms call /api/auth through it, not through a
 * Server Action, because Better Auth only counts attempts (rate limiting) for
 * requests that arrive over HTTP. Logging in or out through it also updates
 * `useSession()`, so the header changes straight away.
 */
export const authClient = createAuthClient({
  // Lets the browser know about the extra `role` field on users.
  plugins: [inferAdditionalFields<Auth>()],
});

type AuthError = { status: number; code?: string; message?: string };

/** Too many attempts in a short time. */
export const isRateLimited = (error: AuthError) => error.status === 429;

/** Better Auth answers 401 for a wrong email or password, and for nothing else at login. */
export const isWrongLogin = (error: AuthError) => error.status === 401;

/** Better Auth answers 400 when the sign-up details break a rule (checked in auth.ts). */
export const isInvalidInput = (error: AuthError) => error.status === 400;
