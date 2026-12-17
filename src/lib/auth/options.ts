import { mongodbAdapter } from "@better-auth/mongo-adapter";
import type { BetterAuthOptions } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import type { Db, MongoClient } from "mongodb";

import type { AuthEnv } from "./env";
import { ROLES } from "./roles";
import { PASSWORD_LENGTH, signUpSchema } from "./schemas";

const DAY = 60 * 60 * 24;

/**
 * Better Auth settings, shared by the app (auth.ts) and scripts such as
 * create-admin, so both store users and passwords the same way.
 */
export function authOptions({ secret, baseURL }: AuthEnv, db: Db, client: MongoClient) {
  return {
    secret,
    baseURL,
    database: mongodbAdapter(db, { client }),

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
        // so nobody can make themselves an admin. Admins are made with
        // `npm run admin:create`.
        role: { type: "string", required: false, defaultValue: ROLES.user, input: false },
      },
    },

    hooks: {
      // The register form checks these rules in the browser. They are checked again
      // here, because anyone can call /api/auth/sign-up/email without the form.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-up/email") return;
        const result = signUpSchema.safeParse(ctx.body);
        if (!result.success) {
          throw new APIError("BAD_REQUEST", { message: result.error.issues[0].message });
        }
        // Store the trimmed name and email.
        return { context: { body: { ...ctx.body, ...result.data } } };
      }),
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
  } satisfies BetterAuthOptions;
}
