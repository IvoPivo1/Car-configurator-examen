/**
 * Fills the database with the brands, models and options in scripts/seed/data.
 *
 *   npm run seed            validate, create indexes and upsert everything
 *   npm run seed -- --check validate data and image paths only (no database needed)
 *
 * Safe to run many times: brands are matched by slug, models by brand + slug,
 * and existing category/option ids are kept.
 */
import "./load-env";

import path from "node:path";

import { collections } from "../src/lib/db/collections";
import { readDbEnv } from "../src/lib/db/env";
import { ensureIndexes } from "../src/lib/db/indexes";
import { createMongoClient } from "../src/lib/db/mongo";
import { buildModelDocument, loadSeedFiles, missingImages } from "./seed/lib";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "scripts", "seed", "data");
const PUBLIC_DIR = path.join(ROOT, "public");

async function main() {
  const checkOnly = process.argv.includes("--check");
  const files = loadSeedFiles(DATA_DIR);

  const missing = files.flatMap((file) =>
    missingImages(file, PUBLIC_DIR).map((p) => `${file.brand.slug}: ${p}`),
  );
  if (missing.length) {
    throw new Error(`These image files do not exist in /public:\n  ${missing.join("\n  ")}`);
  }

  const modelCount = files.reduce((n, f) => n + f.models.length, 0);
  console.log(`✓ Seed data is valid: ${files.length} brands, ${modelCount} models`);
  if (checkOnly) return;

  const { uri, dbName } = readDbEnv();
  const client = createMongoClient(uri);
  try {
    await client.connect();
    const db = client.db(dbName);
    await ensureIndexes(db);
    const { brands, models } = collections(db);

    for (const file of files) {
      const now = new Date();
      const brand = await brands.findOneAndUpdate(
        { slug: file.brand.slug },
        { $set: { ...file.brand, updatedAt: now }, $setOnInsert: { createdAt: now } },
        { upsert: true, returnDocument: "after" },
      );
      if (!brand) throw new Error(`Could not upsert brand ${file.brand.slug}`);

      for (const data of file.models) {
        const existing = await models.findOne(
          { brandId: brand._id, slug: data.slug },
          { projection: { _id: 1, createdAt: 1, optionCategories: 1 } },
        );
        const doc = buildModelDocument(data, brand._id, existing, now);
        await models.replaceOne({ _id: doc._id }, doc, { upsert: true });
        const options = doc.optionCategories.reduce((n, c) => n + c.options.length, 0);
        console.log(
          `  ${existing ? "updated" : "created"} ${brand.name} ${doc.name} (${options} options)`,
        );
      }
    }
    console.log(`✓ Seeded database "${dbName}"`);
  } finally {
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error("✗ Seed failed");
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
