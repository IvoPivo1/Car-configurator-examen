import "server-only";

import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { getSharedDb, getSharedMongoClient } from "@/lib/db/client";

import { readAuthEnv } from "./env";

const DAY = 60 * 60 * 24;

/** Rules for passwords, shared with the register form (#38). */
export const PASSWORD_LENGTH = { min: 10, max: 128 } as const;

function createAuth() {
  const { secret, baseURL } = readAuthEnv();

  return betterAuth({
    secret,
    baseURL,
    database: mongodbAdapter(getSharedDb(), { client: getSharedMongoClient() }),

    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_LENGTH.min,
      maxPasswordLength: PASSWORD_LENGTH.max,
      // Log the user in straight after they register.
      autoSignIn: true,
    },

    user: {
      additionalFields: {
        // "user" or "admin". `input: false` means the register form cannot set it,
        // so nobody can make themselves an admin (#60).
        role: { type: "string", required: false, defaultValue: "user", input: false },
      },
    },

    session: {
      // Log out after a week without visits. Each day with a visit extends it.
      expiresIn: 7 * DAY,
      updateAge: DAY,
    },

    // Counted in the database, because on Vercel each request can run on a different server.
    rateLimit: { enabled: true, storage: "database" },

    advanced: {
      // HttpOnly so scripts cannot read the session, SameSite=Lax against CSRF,
      // and Secure whenever the site runs on https.
      useSecureCookies: baseURL.startsWith("https://"),
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
    },

    // Lets Server Actions set the login cookie. Must be the last plugin.
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type Session = Auth["$Infer"]["Session"];

let auth: Auth | undefined;

/**
 * The Better Auth instance. It is created on first use, so importing this module
 * never needs the environment variables or the database (builds stay simple).
 */
export function getAuth(): Auth {
  auth ??= createAuth();
  return auth;
}
