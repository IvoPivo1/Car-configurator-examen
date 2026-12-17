/**
 * Creates the test admin account, or gives an existing user the admin role.
 *
 *   npm run admin:create
 *
 * Reads ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME (optional) from .env.local.
 * Safe to run many times. The password of an existing user is never changed.
 */
import "./load-env";

import { betterAuth } from "better-auth";

import { readAuthEnv } from "../src/lib/auth/env";
import { authOptions } from "../src/lib/auth/options";
import { ROLES } from "../src/lib/auth/roles";
import { signUpSchema } from "../src/lib/auth/schemas";
import { readDbEnv } from "../src/lib/db/env";
import { createMongoClient } from "../src/lib/db/mongo";

/** Better Auth's user collection (its default name). */
const USER_COLLECTION = "user";

async function main() {
  const missing = ["ADMIN_EMAIL", "ADMIN_PASSWORD"].filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Set ${missing.join(" and ")} in .env.local first (see .env.example).`);
  }

  const input = signUpSchema.safeParse({
    name: process.env.ADMIN_NAME || "Test Admin",
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  if (!input.success) {
    const problems = input.error.issues.map(
      (i) => `  ADMIN_${String(i.path[0]).toUpperCase()}: ${i.message}`,
    );
    throw new Error(`Fix the admin values in .env.local:\n${problems.join("\n")}`);
  }
  const { name, password } = input.data;
  // Better Auth stores emails in lowercase.
  const email = input.data.email.toLowerCase();

  const { uri, dbName } = readDbEnv();
  const client = createMongoClient(uri);
  try {
    const db = client.db(dbName);
    const users = db.collection(USER_COLLECTION);

    if (await users.findOne({ email })) {
      console.log(`✓ ${email} already exists. The password is unchanged.`);
    } else {
      // Same settings as the app, so the password is hashed the same way.
      const auth = betterAuth(authOptions(readAuthEnv(), db, client));
      await auth.api.signUpEmail({ body: { name, email, password } });
      console.log(`✓ Created ${email}`);
    }

    await users.updateOne({ email }, { $set: { role: ROLES.admin, updatedAt: new Date() } });
    console.log(`✓ ${email} is an admin. Log in at /login and open /admin.`);
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error(`✗ ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
