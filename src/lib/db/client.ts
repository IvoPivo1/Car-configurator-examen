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
 * Returns the shared MongoClient without waiting for it to connect. The driver
 * connects on the first query. Better Auth uses this, because it needs the
 * database when it is set up, before any request has run.
 */
export function getSharedMongoClient(): MongoClient {
  cache.client ??= createMongoClient(readDbEnv().uri);
  return cache.client;
}

/**
 * Returns a connected MongoClient. The connection is opened on first use and
 * then reused, so importing this module never connects (and builds work
 * without a database).
 */
export function getMongoClient(): Promise<MongoClient> {
  if (!cache.promise) {
    const client = getSharedMongoClient();
    cache.promise = client.connect().catch((error: unknown) => {
      // Let the next request try again instead of caching the failure. The client
      // itself is kept, because Better Auth holds on to it.
      cache.promise = undefined;
      throw error;
    });
  }
  return cache.promise;
}

/** The app database, without waiting for the connection. */
export function getSharedDb(): Db {
  return getSharedMongoClient().db(readDbEnv().dbName);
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
