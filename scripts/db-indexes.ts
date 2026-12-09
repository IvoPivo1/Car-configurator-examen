/**
 * Creates the database indexes. Run with `npm run db:indexes`.
 * `npm run seed` also runs this, so you only need it on its own for an empty database.
 */
import "./load-env";

import { readDbEnv } from "../src/lib/db/env";
import { ensureIndexes } from "../src/lib/db/indexes";
import { createMongoClient } from "../src/lib/db/mongo";

async function main() {
  const { uri, dbName } = readDbEnv();
  const client = createMongoClient(uri);
  try {
    await client.connect();
    const names = await ensureIndexes(client.db(dbName));
    console.log(`✓ Indexes ready: ${names.join(", ")}`);
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error("✗ Could not create indexes");
  console.error(`  ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
