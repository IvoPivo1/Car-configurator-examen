import "server-only";

import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { getSharedDb, getSharedMongoClient } from "@/lib/db/client";

import { readAuthEnv } from "./env";
import { authOptions } from "./options";

function createAuth() {
  return betterAuth({
    ...authOptions(readAuthEnv(), getSharedDb(), getSharedMongoClient()),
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
