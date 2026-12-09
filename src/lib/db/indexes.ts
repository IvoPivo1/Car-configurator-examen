import type { Db } from "mongodb";

import { collections } from "./collections";

/**
 * Creates the indexes from docs/database-plan.md. Safe to run many times:
 * MongoDB skips an index that already exists with the same definition.
 */
export async function ensureIndexes(db: Db): Promise<string[]> {
  const { brands, models, configurations } = collections(db);

  return Promise.all([
    brands.createIndex({ slug: 1 }, { unique: true, name: "slug_unique" }),
    models.createIndex({ brandId: 1, slug: 1 }, { unique: true, name: "brand_slug_unique" }),
    configurations.createIndex({ userId: 1, updatedAt: -1 }, { name: "user_updated" }),
  ]);
}
