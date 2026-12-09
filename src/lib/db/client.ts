import "server-only";

import type { Db, MongoClient } from "mongodb";

import { collections, type Collections } from "./collections";
import { readDbEnv } from "./env";
import { createMongoClient } from "./mongo";

type MongoCache = {
  client?: MongoClient;
  promise?: Promise<MongoClient>;
};

// In development, Next.js reloads modules on every change. Keeping the client on
// `globalThis` stops each reload from opening a new connection pool.
const globalForMongo = globalThis as typeof globalThis & { _mongo?: MongoCache };
const cache: MongoCache =
  process.env.NODE_ENV === "production" ? {} : (globalForMongo._mongo ??= {});

/**
 * Returns a connected MongoClient. The connection is opened on first use and
 * then reused, so importing this module never connects (and builds work
 * without a database).
 */
export function getMongoClient(): Promise<MongoClient> {
  if (!cache.promise) {
    const { uri } = readDbEnv();
    cache.client = createMongoClient(uri);
    cache.promise = cache.client.connect().catch((error: unknown) => {
      // Let the next request try again instead of caching the failure.
      cache.client = undefined;
      cache.promise = undefined;
      throw error;
    });
  }
  return cache.promise;
}

/** Returns the app database (name from `MONGODB_DB`, default `configauto`). */
export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  return client.db(readDbEnv().dbName);
}

/** Returns typed accessors for `brands`, `models` and `configurations`. */
export async function getCollections(): Promise<Collections> {
  return collections(await getDb());
}
