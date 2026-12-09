/**
 * Development health check: connects to MongoDB, pings it and lists the collections.
 * Run with `npm run db:check`.
 */
import "./load-env";

import { readDbEnv } from "../src/lib/db/env";
import { createMongoClient } from "../src/lib/db/mongo";

async function main() {
  const { uri, dbName } = readDbEnv();
  const host = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, "http://")).host.replace(/^.*@/, "");
  const client = createMongoClient(uri);
  const started = Date.now();

  try {
    await client.connect();
    const db = client.db(dbName);
    await db.command({ ping: 1 });
    const collections = (await db.listCollections({}, { nameOnly: true }).toArray())
      .map((c) => c.name)
      .sort();

    console.log(`✓ Connected to ${host} in ${Date.now() - started} ms`);
    console.log(`  Database: ${dbName}`);
    console.log(`  Collections: ${collections.length ? collections.join(", ") : "(none yet)"}`);
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error("✗ Could not connect to MongoDB");
  console.error(`  ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
